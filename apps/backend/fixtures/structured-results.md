# QVAC OCR + structuring — results

Generated: 2026-08-23T12:18:09.292Z

## 01-merchandise-wholesale-vendor.png

**OCR raw text:**
```
WHOLESALE
VENDOR
XYZ
Purchase
Invoice
Date:
2026-08-10
client:
nazzus
ecommerce
Retro
t-shirts
x200
320,000
Internal shipping included
TOTAL:
CRC 320,000
```

**Structured output (model raw JSON):**
```json
{
  "vendor": "XYZ",
  "date": "2026-08-10",
  "amount": 320000,
  "currency": "CRC",
  "category": "merchandise",
  "items": ["Retro t-shirts", "x200"]
}
```

**extractionConfident:** true

## 02-shipping-logistics.png

**OCR raw text:**
```
NATIONAL
MAIL
shipping Receipt
Date:
2026-08-11
Tracking:
CN-88213-CR
National
shipping
x30
packages
Zone:
GAM
TOTAL:
CRC
'89
000
```

**Structured output (model raw JSON):**
```json
{
  "vendor": "National Mail",
  "date": "2026-08-11",
  "amount": 89000,
  "currency": "CRC",
  "category": "shipping",
  "items": ["x30", "packages", "Zone: GAM"]
}
```

**extractionConfident:** true

## 03-advertising-meta-ads.png

**OCR raw text:**
```
Meta
Ads
Billing Summary
Ad
account:
nazzus-hackathon
Period:
Aug
01-12
2026
Campaign:
August
conversions
Amount charged:
CRC
000'59
Payment
method:
*** *
4471
```

**Structured output (model raw JSON):**
```json
{
  "vendor": "nazzus-hackathon",
  "date": "2026-08-12",
  "amount": 59,
  "currency": "CRC",
  "category": "advertising",
  "items": ["Ad", "Billing Summary", "Campaign", "conversions", "Amount charged", "Payment method"]
}
```

**extractionConfident:** true

## 04-marketplace-commission.png

**OCR raw text:**
```
Mercado
Libre
Commissions
Commission
Detail
Period:
July
2026
Sales processed:
18
Total
commission:
CRC
45,000
Cutoff
date:
2026-08-05
```

**Structured output (model raw JSON):**
```json
{
  "vendor": "Mercado Libre",
  "date": "2026-08-05",
  "amount": 45000,
  "currency": "CRC",
  "category": "marketplace_commission",
  "items": ["Mercado Libre", "Commissions", "Commission", "Detail", "Period", "July", "2026", "Sales processed", "18", "Total commission", "CRC", "45,000", "Cutoff date", "2026-08-05"]
}
```

**extractionConfident:** true

## 05-low-light-blurry.png

**OCR raw text:**
```
Ca
0ae1 Jan @
) (
1
```

**Structured output (model raw JSON):**
```json
{
  "vendor": null,
  "date": null,
  "amount": null,
  "currency": "CRC",
  "category": null,
  "items": []
}
```

**extractionConfident:** false

---

**Success rate: 4/5 extracted with confidence.**