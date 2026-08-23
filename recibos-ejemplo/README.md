# Recibos de ejemplo

Recibos reales (fotos, no sintéticos) para probar el pipeline a mano desde
`/subir` en el dashboard — subís uno, ves el OCR + extracción + decisión real.

No depende de WooCommerce ni de datos de ningún compañero: son solo imágenes
para ejercitar OCR → extracción → reglas de negocio de punta a punta.

**Distinto de `apps/backend/fixtures/receipts/`** — esos son sintéticos
(generados por `fixtures/generate-test-receipts.py`) y están enganchados a
los scripts automatizados (`npm run qvac:ocr-test` / `qvac:structure-test` /
`qvac:decision-test`). Esta carpeta es para pruebas manuales con recibos
reales, no toca esos scripts.

Formatos aceptados por el formulario de subida: imagen (jpg/png) o PDF.
