# QVAC full pipeline — OCR + rules + explanation

Generated: 2026-08-23T12:24:21.147Z

## 01-merchandise-wholesale-vendor.png

**Extracted:** `{"vendor":"XYZ","date":"2026-08-10","amount":320000,"currency":"CRC","category":"merchandise","items":["Retro t-shirts","x200"]}`
**extractionConfident:** true

**Status:** review
**Explanation (LLM):** "XYZ" is not on the list of authorized vendors — review is recommended before approving.

## 02-shipping-logistics.png

**Extracted:** `{"vendor":"National Mail","date":"2026-08-11","amount":89000,"currency":"CRC","category":"shipping","items":["x30 packages","Zone: GAM"]}`
**extractionConfident:** true

**Status:** review
**Explanation (LLM):** The ₡89,000 expense on shipping exceeds the ₡50,000 limit for this category, review is recommended.

## 03-advertising-meta-ads.png

**Extracted:** `{"vendor":"Meta","date":"2026-08-12","amount":59,"currency":"CRC","category":"advertising","items":["Ads","Billing Summary","Ad","account: nazzus-hackathon","Period: Aug 01-12 2026","Campaign: August conversions","Amount charged: CRC 000'59","Payment method: *** * 4471"]}`
**extractionConfident:** true

**Status:** review
**Explanation (LLM):** "Meta" is not on the list of authorized vendors — review is recommended before approving.

## 04-marketplace-commission.png

**Extracted:** `{"vendor":"Mercado Libre","date":"2026-08-05","amount":45000,"currency":"CRC","category":"marketplace_commission","items":["Mercado Libre","Commission","Detail","Period","July","2026","Sales processed","Total commission","Cutoff date"]}`
**extractionConfident:** true

**Status:** review
**Explanation (LLM):** "Mercado Libre" is not on the list of authorized vendors — review is recommended before approving.

## 05-low-light-blurry.png

**Extracted:** `{"vendor":null,"date":null,"amount":null,"currency":null,"category":null,"items":[]}`
**extractionConfident:** false

**Status:** unreadable
**Explanation (LLM):** Transactions lacking sufficient vendor or amount data are manually reviewed instead of automatically approved.

---

**States reached: review, unreadable (2/4)**