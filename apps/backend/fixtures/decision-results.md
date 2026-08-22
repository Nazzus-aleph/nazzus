# QVAC pipeline completo — OCR + reglas + explicación (Fase 3)

Generado: 2026-08-22T23:45:08.621Z

## 01-mercaderia-proveedor-mayorista.png

**Extracted:** `{"proveedor":"MAYORISTA","fecha":"2026-08-10","monto":320000,"categoria":"mercaderia","items":["Camisetas retro x200","Envio interno incluido"]}`
**extractionConfident:** true

**Status:** revisar
**Explicación (LLM):** "MAYORISTA no está autorizado — se recomienda revisar antes de aprobar."

## 02-envio-logistica.png

**Extracted:** `{"proveedor":null,"fecha":"2026-08-11","monto":68000,"categoria":"envio_logistica","items":["X30 paquetes","Zona: GAM"]}`
**extractionConfident:** false

**Status:** no_pude_leer
**Explicación (LLM):** No se pudo extraer el proveedor y/o el monto con confianza suficiente — se marca para revisión manual en vez de forzar una decisión.

## 03-publicidad-meta-ads.png

**Extracted:** `{"proveedor":null,"fecha":null,"monto":59,"categoria":"publicidad","items":["Ads","Meta","Conversiones agosto"]}`
**extractionConfident:** false

**Status:** no_pude_leer
**Explicación (LLM):** No se pudo confirmar con confianza el proveedor y/o el monto, por lo que se marca para revisión manual en lugar de tomar una decisión.

## 04-comision-marketplace.png

**Extracted:** `{"proveedor":"Mercado Libre","fecha":"2026-08-05","monto":45000,"categoria":"comision_marketplace","items":["Comisiones","Detalle de comision","Periodo: Julio 2026","Ventas procesadas: 18","Comision total: CRC 45,000","Fecha de corte: 2026-08-05"]}`
**extractionConfident:** true

**Status:** revisar
**Explicación (LLM):** "Mercado Libre" no está en la lista de proveedores autorizados — se recomienda revisión antes de aprobar.

## 05-mala-luz-borroso.png

**Extracted:** `{"proveedor":null,"fecha":null,"monto":null,"categoria":null,"items":[]}`
**extractionConfident:** false

**Status:** no_pude_leer
**Explicación (LLM):** No se pudo extraer el proveedor y/o el monto con confianza suficiente — se marca para revisión manual en vez de forzar una decisión.

---

**Estados alcanzados: no_pude_leer, revisar (2/4)**