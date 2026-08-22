# QVAC OCR + estructuración — resultados (Fase 2)

Generado: 2026-08-22T23:29:29.008Z

## 01-mercaderia-proveedor-mayorista.png

**OCR raw text:**
```
PROVEEDOR
MAYORISTA
XYZ
Factura
de Compra
Fecha:
2026-08-10
Cliente:
nazzus
ecommerce
Camisetas
retro
x200
320 , 000
Envio
interno
incluido
TOTAL:
CRC 320,000
```

**Structured output (model raw JSON):**
```json
{
  "proveedor": "MAYORISTA",
  "fecha": "2026-08-10",
  "monto": 320000,
  "categoria": "mercaderia",
  "items": ["Camisetas retro x200", "Envio interno incluido"]
}
```

**extractionConfident:** true

## 02-envio-logistica.png

**OCR raw text:**
```
CORREO
NACIONAL
Comprobante
de
Envio
Fecha :
2026-08-11
Guia:
CN-88213-CR
Envio
nacional
X30 paquetes
Zona:
GAM
TOTAL:
CRC 68,000
```

**Structured output (model raw JSON):**
```json
{
  "proveedor": null,
  "fecha": "2026-08-11",
  "monto": 68000,
  "categoria": "envio_logistica",
  "items": ["X30 paquetes", "Zona: GAM"]
}
```

**extractionConfident:** false

## 03-publicidad-meta-ads.png

**OCR raw text:**
```
Meta
Ads
Resumen
de
facturacion
Cuenta
publicitaria:
nazzus-hackathon
Periodo:
01-12
Ago
2026
Campana:
Conversiones agosto
Monto
cobrado:
CRC
000 ' 59
Metodo
de pago:
** **
4471
```

**Structured output (model raw JSON):**
```json
{
  "proveedor": "nazzus-hackathon",
  "fecha": "2026-12-01",
  "monto": 59,
  "categoria": "publicidad",
  "items": ["Ads", "Meta", "Conversiones agosto"]
}
```

**extractionConfident:** true

## 04-comision-marketplace.png

**OCR raw text:**
```
Mercado
Libre
Comisiones
Detalle
de
comision
Periodo:
Julio 2026
Ventas procesadas:
18
Comision
total:
CRC
45,000
Fecha
de
corte:
2026-08-05
```

**Structured output (model raw JSON):**
```json
{
  "proveedor": "Mercado Libre",
  "fecha": "2026-08-05",
  "monto": 45000,
  "categoria": "comision_marketplace",
  "items": ["Comisiones", "Detalle de comision", "Periodo: Julio 2026", "Ventas procesadas: 18", "Comision total: CRC 45,000", "Fecha de corte: 2026-08-05"]
}
```

**extractionConfident:** true

## 05-mala-luz-borroso.png

**OCR raw text:**
```
20 1nooo
2 Caco
8 8686 06 16
(84216 ()
00 )0 i@
308 (00218
```

**Structured output (model raw JSON):**
```json
{
  "proveedor": null,
  "fecha": null,
  "monto": null,
  "categoria": null,
  "items": []
}
```

**extractionConfident:** false

---

**Tasa de éxito: 3/5 extraídos con confianza.**