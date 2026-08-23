# nazzus

Monorepo — Next.js frontend + Express backend.

```bash
npm install            # instala apps/frontend + apps/backend
npm run dev:frontend   # http://localhost:3000
npm run dev:backend    # http://localhost:4000
```

- **Frontend:** [`apps/frontend`](./apps/frontend/README.md) — guía de
  estructura y convenciones ahí.
- **Backend:** [`apps/backend`](./apps/backend) — Express + TypeScript,
  `GET /health` por ahora.
- **Contexto/reglas del proyecto:** [`.agents/context/project.md`](./.agents/context/project.md)
- **Instrucciones para agentes de IA:** [`AGENTS.md`](./AGENTS.md)
# ⚡ NAZZUS

### The on-device agent that turns receipt chaos into ledger clarity



![QVAC](https://img.shields.io/badge/QVAC-On--Device%20AI-1B4F72?style=for-the-badge)
![Local](https://img.shields.io/badge/100%25-Local%20Inference-0A7B3E?style=for-the-badge)
![Aleph](https://img.shields.io/badge/Aleph%20Hackathon-2026-E74C3C?style=for-the-badge)
![Track](https://img.shields.io/badge/QVAC%20Track%201-Invoice%20Reconciliation-9B59B6?style=for-the-badge)

  


**Nazzus is a 100% local AI agent that reads messy operational expense receipts, structures what matters, and posts it into a ledger automating the back-office grind without ever phoning home.**

  


> 💡 *Finance deserves intelligence that stays on your machine.*  
> *Vision for the pixels. Code for the judgment. Humans for the edge cases.*



---



##  The Core Mission

Back-office reconciliation is still, for too many teams, a human staring at a phone photo and typing numbers into a spreadsheet. That workflow is slow, error-prone, and hostile to privacy when the “smart” alternative means uploading receipts to someone else’s cloud.

**Nazzus exists to end that tradeoff.**


| The old ritual                                  | The Nazzus path                                                |
| ----------------------------------------------- | -------------------------------------------------------------- |
| 📸 Capture → 💬 chat dump → ⌨️ retype → 🤞 hope | 📸 Capture → 🧠 on-device OCR → 📒 ledger row → ✅ clear status |


We built an agent that:

- **Ingests** operational expense receipts as they actually exist (photos, scans, imperfect frames)
- **Understands** them with on-device vision / OCR
- **Structures** merchant, amounts, dates, and signals into clean data
- **Automates** the handoff into a reviewable ledger
- **Runs entirely locally** — no cloud LLM, no remote OCR dependency for the core loop



### From paper trail to posting trail — without leaving the device.



---



## The Nazzus Philosophy

Most “AI for finance” demos hand the whole decision to a model and pray. That is theater. Nazzus is engineering.

> **🛡️ Architectural credo:**  
> Use AI for what it does best — **seeing** and **structuring**.  
> Use **deterministic code** for what finance cannot gamble on — **the final business decision**.



### What the model is allowed to do

The on-device QVAC model is our eyes and our scribe. It extracts text from the image and shapes it into structured JSON. That is a hard, valuable, multimodal problem — and it is where generative / vision models earn their keep.

### What the model is never allowed to do

It does **not** invent approval thresholds.  
It does **not** “feel” whether a spend should pass.  
It does **not** paper over a blurry total with false confidence.



Those calls belong to a **strict rules engine** — transparent `if/else` logic that maps structured fields and confidence into one of four honest outcomes:


| Status                         | Meaning in plain language                                              |
| ------------------------------ | ---------------------------------------------------------------------- |
| **Approved**                   | Clear read. Rules pass. Ready for the ledger.                          |
| **Review**                     | Parsable, but not clean enough to auto-commit.                         |
| **Rejected**                   | Deterministic checks fail.                                             |
| **No pude leer con confianza** | We could not read this safely — **uncertainty is flagged**, not faked. |


```text
        ┌─────────────────────┐
        │   User input (messy)│
        └──────────┬──────────┘
                   ▼
        ┌─────────────────────┐
        │  QVAC on-device AI  │  ← vision / OCR / Na
        │  (probabilistic)    │
        └──────────┬──────────┘
                   ▼
        ┌─────────────────────┐
        │ Deterministic rules │  ← business truth
        │ (if / else only)    │
        └──────────┬──────────┘
                   ▼
              Ledger + Status
```



---



##  Real-World Ready

Clean digital asset are a courtesy. Operations is a rainstorm.

Nazzus is built for the receipts that show up in the wild: angled phone shots, marketplace slips, courier tickets, ad invoices — and the ones taken under **bad light** when someone is already late for the next task.


| We optimize for          | We refuse to hide behind              |
| ------------------------ | ------------------------------------- |
| Glare, skew, compression | Studio-only scans                     |
| Dense, uneven layouts    | Perfect vector PDFs                   |
| Low-light captures       | “It worked on the sample set” theater |
| Honest escalation        | Silent guessing                       |




---



##  Evidence Pack *(drop links before submission)*


| Evidence                                | Drop-in placeholder                    |
| --------------------------------------- | -------------------------------------- |
| 🎬 Demo video                           | `[INSERT_DEMO_VIDEO_LINK]`             |
| 🔗 Code permalinks (QVAC integration)   | `[INSERT_CODE_PERMALINKS]`             |
| 🖥️ Hardware used for inference         | `[INSERT_HARDWARE_SPECS]`              |
| 🧪 Model name + quantization (4B class) | `[INSERT_MODEL_NAME_AND_QUANTIZATION]` |
| ⏱️ Real latency per request             | `[INSERT_REAL_LATENCY_PER_REQUEST]`    |
| 📊 Measured success on our receipt set  | `[INSERT_SUCCESS_RATE_HERE]`           |


> 🎥 The demo should show Nazzus running **locally**, including a **low-confidence** receipt where the agent refuses to bluff and routes to **"No pude leer con confianza"** / human review.

---



## Validation Snapshot

We pressure-tested the idea on a compact, honest set of **five real-world receipts**:


| #   | Category                | Why it’s in the set                                        |
| --- | ----------------------- | ---------------------------------------------------------- |
| 1   | Merchandise             | Everyday operational spend                                 |
| 2   | Shipping                | Logistics density & noise                                  |
| 3   | Ads                     | Growth / media expense trails                              |
| 4   | Marketplace commissions | Fee lines that matter in the ledger                        |
| 5   | Poorly lit photo        | The multimodal stress case that separates demos from tools |


**Headline metric:** `[INSERT_SUCCESS_RATE_HERE]`

---

**Install locally** 

## Nazzus



### See locally. Structure cleanly. Decide deterministically.

  


`[INSERT_DEMO_VIDEO_LINK]`  
`[INSERT_CODE_PERMALINKS]`  
`[INSERT_HARDWARE_SPECS]`

  


⚡ Aleph Hackathon 2026 · QVAC Track 1 · Invoice reconciliation



