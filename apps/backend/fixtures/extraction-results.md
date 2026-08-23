# QVAC extraction — resultados (Fase 2)

OCR: OCR_LATIN. Extracción: QWEN3_4B_INST_Q4_K_M. Generado: 2026-08-23T05:36:49.902Z

## 01-mercaderia-proveedor-mayorista.png

OCR avg confidence: 0.91 — extractionConfident: true

Texto OCR crudo:
```
PROVEEDOR MAYORISTA XYZ Factura de Compra Fecha: 2026-08-10 Cliente: nazzus ecommerce Camisetas retro x200 320 , 000 Envio interno incluido TOTAL: CRC 320,000
```

Extraído:
```json
{
  "proveedor": "MAYORISTA XYZ",
  "fecha": "2026-08-10",
  "monto": 320000,
  "categoria": "mercaderia",
  "items": [
    "Camisetas retro x200"
  ]
}
```

## 02-envio-logistica.png

OCR avg confidence: 0.93 — extractionConfident: true

Texto OCR crudo:
```
CORREO NACIONAL Comprobante de Envio Fecha : 2026-08-11 Guia: CN-88213-CR Envio nacional X30 paquetes Zona: GAM TOTAL: CRC 68,000
```

Extraído:
```json
{
  "proveedor": "CORREO NACIONAL",
  "fecha": "2026-08-11",
  "monto": 68000,
  "categoria": "envio_logistica",
  "items": [
    "X30 paquetes"
  ]
}
```

## 03-publicidad-meta-ads.png

OCR avg confidence: 0.94 — extractionConfident: true

Texto OCR crudo:
```
Meta Ads Resumen de facturacion Cuenta publicitaria: nazzus-hackathon Periodo: 01-12 Ago 2026 Campana: Conversiones agosto Monto cobrado: CRC 000 ' 59 Metodo de pago: ** ** 4471
```

Extraído:
```json
{
  "proveedor": "Meta",
  "fecha": "01-12 Ago 2026",
  "monto": 59,
  "categoria": "publicidad",
  "items": []
}
```

## 04-comision-marketplace.png

OCR avg confidence: 0.92 — extractionConfident: true

Texto OCR crudo:
```
Mercado Libre Comisiones Detalle de comision Periodo: Julio 2026 Ventas procesadas: 18 Comision total: CRC 45,000 Fecha de corte: 2026-08-05
```

Extraído:
```json
{
  "proveedor": "Mercado Libre",
  "fecha": "2026-08-05",
  "monto": 45000,
  "categoria": "comision_marketplace",
  "items": []
}
```

## 05-mala-luz-borroso.png

OCR avg confidence: 0.02 — extractionConfident: false

Texto OCR crudo:
```
20 1nooo 2 Caco 8 8686 06 16 (84216 () 00 )0 i@ 308 (00218
```

Extraído:
```json
{
  "proveedor": null,
  "fecha": null,
  "monto": null,
  "categoria": null,
  "items": []
}
```
