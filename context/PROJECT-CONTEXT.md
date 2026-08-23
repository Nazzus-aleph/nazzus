# ReceiptAI — Project context for developers

**Hackathon:** Aleph Hackathon 2026 **Track:** QVAC — Track 1: Local agents that replace operations work **Team:** 4 people — Danny Carvajal (coordination), Juanpredev (technical/backend), Andres Nuñez (frontend), Jose Araya (team face / delivery) **Time available:** 19 hours **Prize on the line:** $1,000 USDt (1st place in the track)

This document is the project's source of truth. Any AI agent (Claude Code, Cursor, Copilot, etc.) helping to code this must read this entire file before touching any code.

---

## 0\. Roles and responsibilities (defined by the team)

| Person | Role | What they concretely own |
| :---- | :---- | :---- |
| **Juanpredev** | Technical / backend | Sets up the repo. Builds the well-structured JSON that is the project's source of truth (`business_rules.json` \+ the data structure the agent returns), including the technical criteria for the rules. Knows the most out of the group, so also leads the real QVAC integration (OCR \+ Text Generation) — Phases 0, 1, 2, and 3 of the plan below. |
| **Andres Nuñez** | Frontend | Builds the page with Claude's help: HTML, upload form, keeping it clean and easy to use. Phase 4 of the plan below. |
| **Jose Araya** | Team face / delivery | Unanimous group decision. As soon as the project starts taking shape, puts together the pitch, the README the submission requires (explaining everything that was built), and leads the demo video (editing in CapCut). Phase 6 of the plan below — but can start the pitch/README draft in parallel, no need to wait until everything is finished. |
| **Danny Carvajal** | Coordination / general support | Splits up tasks, puts together the planning (this document), and helps wherever needed — support in Phase 5 (integration) and wherever any other phase gets stuck. |

**Practical rule:** Juanpredev is the only person who should be touching the QVAC/rules logic at the same time as someone else — if Andres or Danny need to touch that code, coordinate first so nobody steps on each other.

---

## 1\. What the project is (in one sentence)

A web app where someone uploads a photo or PDF of an ecommerce operating expense (a merchandise/wholesale invoice, a shipping receipt, an advertising receipt, a marketplace commission invoice). An AI agent running 100% locally with QVAC (no cloud, no external API keys) reads the document, extracts the data, compares it against the business's expense rules, and returns a decision with a plain-language explanation.

---

## 2\. Why this project and not another

The track's official brief says, almost verbatim:

> "Invoice reconciliation. Ingest invoices (PDFs, photos, scans) with OCR, extract line items, match them against purchase orders or bank statements, and flag mismatches with an explanation a human can check in five seconds. This is the flagship use case; nail it, and you're competitive."

This is the project, nearly word for word. There's no need to invent anything more ambitious — the job is to execute this well.

It also says what makes a submission strong:

> "it works on messy real inputs, not one handpicked clean PDF… it shows its reasoning so a human can audit it… an agent that flags uncertainty beats one that confidently hallucinates a number."

Translated into concrete requirements:

1. Test with genuinely messy inputs (low light, not just one neatly hand-picked PDF)
2. Every decision must show the "why" in a sentence a person can validate in 5 seconds
3. If the agent isn't sure about a piece of data, it must say so — never confidently make up a number

**Coverage of the track's 5 official sub-cases** (full detail in Section 10): the project solidly covers invoice reconciliation (the flagship), NLP-to-finance, and multimodal document understanding. Payment and transaction analysis is only covered if the duplicate-detection stretch goal gets built. Post-trigger credit risk workflow is deliberately out of scope — it's a different flow, not a variation of the one we're building. The brief explicitly says that nailing the flagship case alone already makes you competitive, so there's no need to force all 5.

---

## 3\. Hard rules — what NOT to build under any circumstances

With 19 hours, any of these things can sink the entire project. Non-negotiable, even with time to spare:

- ❌ Nothing involving Hacienda (Costa Rica's tax authority) or any government API. Requires OAuth2, XAdES digital signatures, XML with specific namespaces, a 50-digit key. It's a project in itself, not a 2-hour feature.
- ❌ No WDK or real wallets. Requires test funds, network configuration, risk of failing live during the demo.
- ❌ No calls to any external API of any kind (weather, exchange rate, whatever). If the venue's wifi drops, the demo drops with it. Everything must be able to run without internet.
- ❌ Reading full bank statements
- ❌ Summarizing legal contracts
- ❌ Handwritten documents
- ❌ Exporting to multiple formats (showing it on screen is enough)
- ❌ Any decision that isn't the rules comparison described in Section 7
- ❌ Post-trigger credit risk workflow (one of the track's 5 official sub-cases — see coverage table in Section 10). It's a different flow: triggers off a threshold, gathers documents, summarizes exposure, drafts an internal note, proposes an action, routes it to a person. It's not a variation of the expense-approval flow, it's a different product. Left out on purpose, not by oversight.
- ❌ Inventory management, import, end-to-end logistics — the project is only expense approval from receipts
- ❌ RAG over the business rules (doesn't help with the track's judging criteria, costs time)
- ❌ Deploying to Vercel/hosting with inference running on a server. All QVAC inference must run locally, on the laptop doing the demo. If Vercel is used for anything, it's only as a visual frontend shell — never the AI.

These items go in the README as "future roadmap," never as something being attempted now.

---

## 4\. Technical stack

- **Language:** Python
- **AI SDK:** `tetherto-qvac-sdk` — 100% local inference, 4B model, real documentation at [https://docs.qvac.tether.io/python-sdk/](https://docs.qvac.tether.io/python-sdk/)
- **QVAC capabilities used:** OCR \+ Text Generation (nothing else)
- **Backend/web:** Flask or FastAPI, a single upload endpoint
- **Frontend:** Plain HTML, no heavy framework
- **Rules data:** local JSON file, no database

Two things about the SDK to keep in mind before coding (per the track's official brief):

- VisionPsy isn't supported by the SDK yet. Don't use it even if it shows up in the docs or in the model — use the SDK's OCR and multimodal capabilities directly instead.
- Plan B if native integration fails: QVAC exposes a local HTTP server compatible with the OpenAI API ([https://docs.qvac.tether.io/cli/http-server/](https://docs.qvac.tether.io/cli/http-server/)). Pointing the code at localhost instead of a cloud still counts as valid local inference for the track — it's a legitimate fallback if the native SDK causes last-minute setup trouble.

**Rule for AI agents coding this:**

- Don't make up SDK functions that don't exist — check the real documentation before writing code that uses it. The track's brief is explicit: hallucinated methods, dead code, or a README describing capabilities that don't exist get discarded without further review.
- Keep the code simple: this is a hackathon MVP, not a finished product
- All AI processing runs locally, never call a cloud AI API
- Before putting together the final submission, run the project with inputs no one on the team picked in advance (e.g. have someone outside the dev team upload a surprise receipt) — the brief explicitly penalizes a demo that only works with a hand-picked input.

---

## 5\. End-to-end flow

User uploads an image/PDF of an ecommerce expense

 ↓

\[QVAC OCR\] → raw text from the document

 ↓

\[QVAC Text Generation\] → structured JSON

 { "vendor": str, "date": str, "amount": number,

   "category": str, "items": \[str\] }

 ↓

Complete extraction with reasonable confidence?

 │

 NO ──┴── YES

 │         │

 │    \[Rules engine, plain code, if/else\] → compares against

 │    the business rules

 │         ↓

 │    \[QVAC Text Generation\] → generates a one-sentence explanation

 │         ↓

 └────► Web interface shows: extracted data \+ decision \+ explanation

**Why the rules engine is if/else and not the LLM deciding:** it reduces the risk of the model inventing a threshold that doesn't exist. The LLM only does OCR, structures data, and drafts explanations — it never decides the final outcome. This needs to be explained in the README as a design decision, not hidden.

---

## 6\. Decision states (4, not 3)

- ✅ **Approved** — meets all the rules
- ⚠️ **Review** — unauthorized vendor, or amount exceeds its category's limit
- ❌ **Rejected** — amount exceeds 2x its category's limit
- 🔍 **Could not read with confidence** — OCR or data extraction failed or came back incomplete (amount or vendor couldn't be read). The agent flags this for manual review instead of forcing a decision with a made-up value. This fourth state is mandatory, not optional — it's the concrete evidence the track asks for that the agent "flags uncertainty" instead of hallucinating.

---

## 7\. Business rules (mock, for the demo)

`business_rules.json` file:

{

  "authorized\_vendors": \[

    "Wholesale Vendor XYZ",

    "National Mail",

    "Meta Ads",

    "Google Ads",

    "Mercado Libre \- Commissions"

  \],

  "category\_limits": {

    "merchandise": 500000,

    "shipping": 50000,

    "advertising": 100000,

    "marketplace\_commission": 80000

  }

}

**Decision logic:**

- Vendor isn't on the authorized list → Review
- Amount \> its category's limit → Review
- Amount \> 2x the limit → Rejected
- Everything within the rules → Approved
- Incomplete/uncertain extraction → Could not read with confidence

**Example explanation expected from the model:** "The ₡65,000 expense on advertising exceeds the ₡50,000 monthly limit for this category, review is recommended."

---

## 8\. Test dataset (mandatory, don't just use 1 case)

At least 5 receipts/invoices, covering:

1. A merchandise/wholesale-vendor invoice
2. A shipping/logistics receipt
3. An advertising receipt (e.g. a screenshot of a Meta/Google Ads charge)
4. A marketplace commission invoice
5. One with low light or blur — **mandatory**, the track's brief explicitly calls this out as the kind of input that makes a submission strong

At the end, record and show the real success rate (e.g. "4 out of 5 extracted correctly") in the README and in the video. This figure is evidence, not a cosmetic detail.

---

## 9\. 19-hour plan — with an emergency buffer

| Phase | What it includes | Time | Owner | Emergency cutover if running behind |
| :---- | :---- | :---- | :---- | :---- |
| **0 — Setup** | Install Python \+ tetherto-qvac-sdk on all 4 laptops, download the 4B model, "hello world" from the terminal, confirm it runs on at least 2 laptops (backup demo), create the repo | 1h | Juanpredev (repo) \+ everyone (install on their own laptops) | Can't be skipped, it's blocking |
| **1 — OCR** | Get the 5 test receipts (including the low-light one), test QVAC's OCR, document the raw output | 1.5h | Juanpredev, with Danny helping source the test receipts | If OCR fails a lot, drop to 3 receipts |
| **2 — Structure data** | Prompt for JSON `{vendor, date, amount, category, items}`, test with all 5 receipts, handle malformed JSON (simple retry, if it still fails → "Could not read with confidence") | 2.5h | Juanpredev | If the JSON comes out dirty, hardcode an emergency parse for 1-2 cases |
| **3 — Rules engine** | `business_rules.json` (source of truth), comparison function, natural-language explanation prompt | 2h | Juanpredev | It's simple code, shouldn't run behind |
| **4 — Web interface** | Flask/FastAPI with one upload endpoint, HTML form, result cards | 2.5h | Andres Nuñez (with Claude) | Minimal styling, use a CSS CDN (e.g. Bootstrap), nothing custom |
| **5 — Integration** | Wire up the whole flow, test all 5 receipts end to end, confirm each of the 4 states shows up, record the success rate | 2h | Juanpredev \+ Andres, with Danny coordinating/helping unblock | — |
| **6 — Submission** | Full README, permalinks to the code where QVAC is used, demo video, model/quantization/hardware used, clarify that it runs locally, test a clean clone | 2h | Jose Araya (pitch, README, video in CapCut) — can start the draft in parallel ahead of time | Non-negotiable — no video, no submission |
| **Buffer** | For whatever always goes wrong (libraries, a laptop that won't build, etc.) | \~5.5h | Everyone, wherever it gets stuck | — |

### Suggested parallel order

1. Juanpredev does Phase 0 (setup \+ repo) while Danny and the rest prepare the 5 test receipts
2. In parallel: Phase 1 (OCR, Juanpredev) \+ Phase 3 (rules, also Juanpredev but doesn't depend on the model — the rules JSON can be worked on ahead of time while OCR runs)
3. Phase 2 depends on Phase 1 being ready
4. Phase 4 (Andres, interface) can start in parallel with Phase 2 — it only needs the form, not the real logic yet
5. Phase 5 brings it all together — needs 2, 3, and 4 ready
6. Phase 6 (Jose) at the end for the final video/README, but the pitch draft and README structure can start early, in parallel with the other phases

### Emergency cutover if there's no working end-to-end flow by hour 10

The absolute minimum POC that must be demoable no matter what:

1. Upload a photo of a receipt
2. The agent returns structured JSON (even if tuned on a single example, not five)
3. Comparison against the rules JSON → a decision with an explanation

That alone, shown well, with the QVAC code linked in the README, already satisfies the track's "flagship" case. Everything else (5 receipts, success rate, low-light case, duplicates) adds points but isn't the minimum defensible bar.

---

## 10\. Optional stretch goals (only if there's real time left over, never at the expense of Phase 6)

**Priority \#1 if even 1 hour is left over — Duplicate detection:** same vendor \+ amount \+ date already logged before → flag as a possible duplicate. It's the cheapest improvement on top of the rules engine that already exists (one more comparison, not a new flow), and it unlocks the most extra coverage: the brief explicitly mentions "duplicate-charge detection" within Payment and transaction analysis, one of the track's 5 sub-cases we don't currently cover. With this we'd go from covering 3 of 5 sub-cases to 4 of 5.

Nothing else. With 19 hours, there's no room for post-trigger credit risk workflow, WDK, Hacienda, RAG, or multi-model setups. If someone proposes adding something not on this list, the default answer is no.

### Coverage of the track's 5 official sub-cases (for the README)

| Brief sub-case | Coverage |
| :---- | :---- |
| Invoice reconciliation (flagship) | ✅ Core of the project |
| Post-trigger credit risk workflow | ❌ Out of scope, different flow |
| Payment and transaction analysis | ⚠️ Only if duplicate detection gets added |
| NLP-to-finance, generally | ✅ The rules engine is literally "expense receipts into a ledger," the brief's own textual example — cite it that way in the README |
| Multimodal document understanding | ✅ Covered (a low-light photo is a test-set requirement); the handwritten-note part is deliberately out of scope |

No need to cover all 5 — the brief explicitly says nailing case \#1 alone already makes you competitive. Covering 3-4 of 5 with real evidence beats forcing all 5 halfway.

---

## 11\. Submission requirements — final checklist

**Primary owner:** Jose Araya, with Danny supporting wherever needed and Juanpredev confirming technical details (permalinks, model, latency).

- [ ] Public GitHub repo with a README
- [ ] README explains what was built, which QVAC capabilities were used, and why the rules are deterministic (not an LLM decision) — explicitly mention that the project covers "expense receipts into a ledger," the track brief's own textual NLP-to-finance example
- [ ] Direct links (permalinks) to the exact lines of code where QVAC is called
- [ ] Recorded demo video showing the flow running locally, including a low-confidence case (edited in CapCut)
- [ ] README explicitly clarifies that inference runs locally (not on Vercel or any hosting)
- [ ] Details on the model used, quantization, hardware it ran on, and approximate latency per request (measure a real run's actual time, don't estimate it)
- [ ] Setup instructions that work from a clean clone (tested by someone who didn't write that code)

---

## 12\. Official SDK resources (check before making anything up)

- General documentation: [https://docs.qvac.tether.io/](https://docs.qvac.tether.io/)
- Core concepts: [https://docs.qvac.tether.io/introduction/](https://docs.qvac.tether.io/introduction/)
- System requirements and compatibility: [https://docs.qvac.tether.io/system-requirements/](https://docs.qvac.tether.io/system-requirements/)
- Python quickstart: [https://docs.qvac.tether.io/python-sdk/](https://docs.qvac.tether.io/python-sdk/)
- API reference: [https://docs.qvac.tether.io/reference/api/](https://docs.qvac.tether.io/reference/api/)
- Troubleshooting: [https://docs.qvac.tether.io/troubleshooting/](https://docs.qvac.tether.io/troubleshooting/)
- OCR: [https://docs.qvac.tether.io/ai-capabilities/ocr/](https://docs.qvac.tether.io/ai-capabilities/ocr/)
- Text generation: [https://docs.qvac.tether.io/ai-capabilities/text-generation/](https://docs.qvac.tether.io/ai-capabilities/text-generation/)
- Multimodal: [https://docs.qvac.tether.io/ai-capabilities/multimodal/](https://docs.qvac.tether.io/ai-capabilities/multimodal/)
- OpenAI-compatible HTTP server (plan B): [https://docs.qvac.tether.io/cli/http-server/](https://docs.qvac.tether.io/cli/http-server/)
- Models on Hugging Face: [https://huggingface.co/qvac](https://huggingface.co/qvac)

**RAM budget** (from the official brief): a 4B model at Q4 quantization needs \~4GB of RAM — that's the practical ceiling on a normal laptop. The model downloads once, on first use (\~2.5GB for a 4B). Confirm this in Phase 0 before committing to a larger model.
