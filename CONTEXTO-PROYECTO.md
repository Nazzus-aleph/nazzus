# ReciboIA — Contexto del proyecto para desarrolladores

**Hackathon:** Aleph Hackathon 2026 **Track:** QVAC — Track 1: Local agents that replace operations work **Equipo:** 4 personas — Danny Carvajal (coordinación), Juanpredev (técnico/backend), Andres Nuñez (frontend), Jose Araya (cara del equipo / entrega) **Tiempo disponible:** 19 horas **Premio en juego:** $1,000 USDt (1er lugar del track)

Este documento es la fuente de verdad del proyecto. Cualquier agente de IA (Claude Code, Cursor, Copilot, etc.) que ayude a programar esto debe leer este archivo completo antes de tocar código.

---

## 0\. Roles y responsabilidades (definido por el equipo)

| Persona | Rol | Qué le toca concretamente |
| :---- | :---- | :---- |
| **Juanpredev** | Técnico / backend | Arma el repo. Construye el JSON bien estructurado que es el source of truth del proyecto (`reglas_negocio.json` \+ la estructura de datos que devuelve el agente), incluyendo el criterio técnico de las reglas. Es el que más sabe del grupo, así que también lidera la integración real de QVAC (OCR \+ Text Generation) — Fases 0, 1, 2 y 3 del plan de abajo. |
| **Andres Nuñez** | Frontend | Arma la página con ayuda de Claude: HTML, formulario de upload, que se vea prolijo y sea fácil de usar. Fase 4 del plan de abajo. |
| **Jose Araya** | Cara del equipo / entrega | Decisión unánime del grupo. Apenas el proyecto empiece a tomar forma, arma el pitch, el README que pide la submission (explicando todo lo que se construyó), y lidera el video demo (edición en CapCut). Fase 6 del plan de abajo — pero puede empezar el borrador de pitch/README en paralelo, no hace falta esperar a que todo esté terminado. |
| **Danny Carvajal** | Coordinación / apoyo general | Divide tareas, arma el planeamiento (este documento), y ayuda donde haga falta — apoyo en Fase 5 (integración) y en lo que se trabe en cualquier otra fase. |

**Regla práctica:** Juanpredev es la única persona que debería estar tocando la lógica de QVAC/reglas al mismo tiempo que otro — si Andres o Danny necesitan tocar ese código, coordinar antes para no pisarse.

---

## 1\. Qué es el proyecto (en una frase)

Una app web donde alguien sube la foto o PDF de un gasto operativo de un ecommerce (factura de mercadería, comprobante de envío, recibo de publicidad, factura de comisión de marketplace). Un agente de IA corriendo 100% local con QVAC (sin cloud, sin API keys externas) lee el documento, extrae los datos, los compara contra reglas de gasto del negocio, y devuelve una decisión con explicación en lenguaje simple.

---

## 2\. Por qué este proyecto y no otro

El brief oficial del track dice, casi textual:

> "Invoice reconciliation. Ingest invoices (PDFs, photos, scans) with OCR, extract line items, match them against purchase orders or bank statements, and flag mismatches with an explanation a human can check in five seconds. This is the flagship use case; nail it, and you're competitive."

Esto es el proyecto, casi palabra por palabra. No hay que inventar nada más ambicioso — hay que ejecutar esto bien.

También dice qué hace fuerte a una submission:

> "it works on messy real inputs, not one handpicked clean PDF… it shows its reasoning so a human can audit it… an agent that flags uncertainty beats one that confidently hallucinates a number."

Traducido a requisitos concretos:

1. Probar con inputs sucios de verdad (mala luz, no solo un PDF prolijo elegido a dedo)  
2. Cada decisión debe mostrar el "por qué" en una frase que una persona valide en 5 segundos  
3. Si el agente no está seguro de un dato, debe decirlo — nunca inventar un número con confianza

**Cobertura de los 5 sub-casos que lista el brief del track** (detalle completo en la Sección 10): el proyecto cubre de forma sólida invoice reconciliation (el flagship), NLP-to-finance, y multimodal document understanding. Payment and transaction analysis se cubre solo si se llega a la mejora de duplicados. Post-trigger credit risk workflow queda deliberadamente fuera de scope — es un flujo distinto, no una variación del que estamos construyendo. El brief dice explícitamente que con el caso flagship bien hecho ya se es competitivo, así que no hace falta forzar los 5\.

---

## 3\. Reglas duras — qué NO construir bajo ninguna circunstancia

Con 19 horas, cualquiera de estas cosas puede hacer fallar todo el proyecto. No se negocian, aunque sobre tiempo:

- ❌ Nada de Hacienda ni ninguna API gubernamental. Requiere OAuth2, firma digital XAdES, XML con namespaces específicos, clave de 50 dígitos. Es un proyecto en sí mismo, no una feature de 2 horas.  
- ❌ Nada de WDK ni wallets reales. Requiere fondos de prueba, configuración de red, riesgo de fallar en vivo durante la demo.  
- ❌ Ninguna llamada a una API externa de ningún tipo (clima, tipo de cambio, lo que sea). Si se cae el wifi de la sede, se cae la demo. Todo debe poder correr sin internet.  
- ❌ Lectura de extractos bancarios completos  
- ❌ Resumen de contratos legales  
- ❌ Documentos manuscritos  
- ❌ Exportar a múltiples formatos (con mostrarlo en pantalla alcanza)  
- ❌ Cualquier decisión que no sea la comparación de reglas descrita en la Sección 7  
- ❌ Post-trigger credit risk workflow (uno de los 5 sub-casos oficiales del track — ver tabla de cobertura en la Sección 10). Es un flujo distinto: dispara un umbral, junta documentos, resume exposición, redacta nota interna, propone acción, rutea a una persona. No es una variación del flujo de aprobación de gastos, es otro producto. Queda fuera a propósito, no por olvido.  
- ❌ Gestión de inventario, importación, logística end-to-end — el proyecto es solo aprobación de gastos a partir de recibos  
- ❌ RAG sobre las reglas de negocio (no aporta al criterio del track, resta tiempo)  
- ❌ Deploy en Vercel/hosting con la inferencia corriendo en un servidor. Toda la inferencia de QVAC debe correr local, en la laptop que hace la demo. Si se usa Vercel para algo, es solo cascarita visual del frontend — nunca la IA.

Estas cosas van en el README como "roadmap futuro", nunca como algo que se intenta construir ahora.

---

## 4\. Stack técnico

- **Lenguaje:** Python  
- **SDK de IA:** `tetherto-qvac-sdk` — inferencia 100% local, modelo 4B, documentación real en [https://docs.qvac.tether.io/python-sdk/](https://docs.qvac.tether.io/python-sdk/)  
- **Capabilities de QVAC usadas:** OCR \+ Text Generation (nada más)  
- **Backend/web:** Flask o FastAPI, un solo endpoint de upload  
- **Frontend:** HTML simple, sin framework pesado  
- **Datos de reglas:** archivo JSON local, no base de datos

Dos cosas del SDK a tener en cuenta antes de programar (según el brief oficial del track):

- VisionPsy no está soportado todavía por el SDK. No usarlo aunque aparezca en la documentación o en el modelo — usar las capabilities de OCR y multimodal del SDK directamente en su lugar.  
- Plan B si falla la integración nativa: QVAC expone un servidor HTTP local compatible con la API de OpenAI ([https://docs.qvac.tether.io/cli/http-server/](https://docs.qvac.tether.io/cli/http-server/)). Apuntar el código a localhost en vez de a una nube sigue contando como inferencia local válida para el track — es una alternativa legítima si el SDK nativo da problemas de setup a último momento.

**Regla para agentes de IA que programen esto:**

- No inventar funciones del SDK que no existan — revisar la documentación real antes de escribir código que la use. El brief del track es explícito: métodos alucinados, código muerto, o un README que describe capacidades que no existen se descartan sin revisión adicional.  
- Mantener el código simple: esto es un MVP de hackathon, no un producto final  
- Todo el procesamiento de IA corre local, nunca llamar a una API de IA en la nube  
- Antes de armar la submission final, correr el proyecto con inputs que nadie del equipo eligió de antemano (ej. que alguien fuera del desarrollo suba un recibo sorpresa) — el brief penaliza explícitamente una demo que solo funciona con un input elegido a dedo.

---

## 5\. Flujo end-to-end

Usuario sube imagen/PDF de un gasto del ecommerce

 ↓

\[QVAC OCR\] → texto crudo del documento

 ↓

\[QVAC Text Generation\] → JSON estructurado

 { "proveedor": str, "fecha": str, "monto": number,

   "categoria": str, "items": \[str\] }

 ↓

¿Extracción completa y con confianza razonable?

 │

 NO ──┴── SÍ

 │         │

 │    \[Motor de reglas, código propio, if/else\] → compara contra

 │    reglas del negocio

 │         ↓

 │    \[QVAC Text Generation\] → genera explicación en una frase

 │         ↓

 └────► Interfaz web muestra: datos extraídos \+ decisión \+ explicación

**Por qué el motor de reglas es if/else y no el LLM decidiendo:** reduce el riesgo de que el modelo invente un umbral que no existe. El LLM solo hace OCR, estructura datos, y redacta explicaciones — nunca decide el resultado final. Esto hay que explicarlo así en el README como decisión de diseño, no ocultarlo.

---

## 6\. Estados de decisión (4, no 3\)

- ✅ **Aprobado** — cumple todas las reglas  
- ⚠️ **Revisar** — proveedor no autorizado, o monto supera el límite de su categoría  
- ❌ **Rechazado** — monto supera 2x el límite de su categoría  
- 🔍 **No pude leer con confianza** — el OCR o la extracción de datos falló o quedó incompleta (monto o proveedor no se pudieron leer). El agente marca esto para revisión manual en vez de forzar una decisión con un dato inventado. Este cuarto estado es obligatorio, no opcional — es la evidencia concreta que pide el track de que el agente "flags uncertainty" en vez de alucinar.

---

## 7\. Reglas de negocio (mock, para el demo)

Archivo `reglas_negocio.json`:

{

  "proveedores\_autorizados": \[

    "Proveedor Mayorista XYZ",

    "Correo Nacional",

    "Meta Ads",

    "Google Ads",

    "Mercado Libre \- Comisiones"

  \],

  "limites\_por\_categoria": {

    "mercaderia": 500000,

    "envio\_logistica": 50000,

    "publicidad": 100000,

    "comision\_marketplace": 80000

  }

}

**Lógica de decisión:**

- Proveedor no está en la lista autorizada → Revisar  
- Monto \> límite de su categoría → Revisar  
- Monto \> 2x el límite → Rechazado  
- Todo dentro de reglas → Aprobado  
- Extracción incompleta/dudosa → No pude leer con confianza

**Ejemplo de explicación esperada del modelo:** "El gasto de ₡65,000 en publicidad supera el límite mensual de ₡50,000 para esta categoría, se recomienda revisión."

---

## 8\. Set de datos de prueba (obligatorio, no usar solo 1 caso)

Mínimo 5 recibos/facturas, cubriendo:

1. Una factura de mercadería/proveedor mayorista  
2. Un comprobante de envío/logística  
3. Un recibo de publicidad (ej. captura de un cargo de Meta/Google Ads)  
4. Una factura de comisión de marketplace  
5. Uno con mala luz o borroso — **obligatorio**, el brief del track lo menciona explícitamente como el tipo de input que hace fuerte a una submission

Al final, registrar y mostrar la tasa de éxito real (ej. "4 de 5 extraídos correctamente") en el README y en el video. Esta cifra es evidencia, no un detalle cosmético.

---

## 9\. Plan de 19 horas — con colchón de emergencia

| Fase | Qué incluye | Tiempo | Responsable | Corte de emergencia si se atrasan |
| :---- | :---- | :---- | :---- | :---- |
| **0 — Setup** | Instalar Python \+ tetherto-qvac-sdk en las 4 laptops, descargar modelo 4B, "hello world" por terminal, confirmar que corre en al menos 2 laptops (backup demo), crear repo | 1h | Juanpredev (repo) \+ todos (instalación en sus laptops) | No se puede saltar, es bloqueante |
| **1 — OCR** | Conseguir los 5 recibos de prueba (incluido el de mala luz), probar OCR de QVAC, documentar el output crudo | 1.5h | Juanpredev, con Danny ayudando a conseguir los recibos de prueba | Si el OCR falla mucho, bajar a 3 recibos |
| **2 — Estructurar datos** | Prompt para JSON `{proveedor, fecha, monto, categoria, items}`, probar con los 5 recibos, manejar JSON mal formado (reintento simple, si falla → "No pude leer con confianza") | 2.5h | Juanpredev | Si el JSON sale sucio, hardcodear el parseo de emergencia para 1-2 casos |
| **3 — Motor de reglas** | `reglas_negocio.json` (source of truth), función de comparación, prompt de explicación en lenguaje natural | 2h | Juanpredev | Es código simple, no debería atrasarse |
| **4 — Interfaz web** | Flask/FastAPI con un endpoint de upload, formulario HTML, tarjetas de resultado | 2.5h | Andres Nuñez (con Claude) | Estilos mínimos, usar un CDN de CSS (ej. Bootstrap), nada custom |
| **5 — Integración** | Conectar todo el flujo, probar los 5 recibos de punta a punta, confirmar que aparece cada uno de los 4 estados, registrar tasa de éxito | 2h | Juanpredev \+ Andres, con Danny coordinando/ayudando a destrabar | — |
| **6 — Submission** | README completo, permalinks al código donde se usa QVAC, video demo, modelo/cuantización/hardware usado, aclarar que corre local, probar clone limpio | 2h | Jose Araya (pitch, README, video en CapCut) — puede arrancar el borrador en paralelo desde antes | No negociable — sin video no hay entrega |
| **Colchón** | Para lo que sale mal siempre (librerías, laptop que no compila, etc.) | \~5.5h | Todos, según dónde se trabe | — |

### Orden sugerido en paralelo

1. Juanpredev hace Fase 0 (setup \+ repo) mientras Danny y el resto preparan los 5 recibos de prueba  
2. En paralelo: Fase 1 (OCR, Juanpredev) \+ Fase 3 (reglas, también Juanpredev pero no depende del modelo — se puede adelantar el JSON de reglas mientras corre el OCR)  
3. Fase 2 depende de que Fase 1 esté lista  
4. Fase 4 (Andres, interfaz) se puede empezar en paralelo con Fase 2 — solo necesita el formulario, no la lógica real todavía  
5. Fase 5 junta todo — necesita 2, 3 y 4 listas  
6. Fase 6 (Jose) al final para el video/README definitivo, pero el borrador de pitch y estructura del README puede arrancar desde temprano, en paralelo con las demás fases

### Corte de emergencia si a la hora 10 no hay flujo end-to-end funcionando

El POC mínimo absoluto que hay que poder mostrar sí o sí:

1. Subir una foto de recibo  
2. El agente devuelve el JSON estructurado (aunque sea afinado sobre un solo ejemplo, no cinco)  
3. Comparación contra el JSON de reglas → una decisión con explicación

Eso solo, bien mostrado, con el código de QVAC linkeado en el README, ya cumple el caso "flagship" del track. Todo lo demás (5 recibos, tasa de éxito, caso de mala luz, duplicados) suma puntos pero no es lo mínimo defendible.

---

## 10\. Mejoras opcionales (solo si sobra tiempo real, nunca a costa de la Fase 6\)

**Prioridad \#1 si sobra aunque sea 1 hora — Detección de duplicados:** mismo proveedor \+ monto \+ fecha ya cargado antes → marcar como posible duplicado. Es la mejora más barata sobre el motor de reglas que ya existe (una comparación más, no un flujo nuevo), y es la que más cobertura extra desbloquea: el brief menciona "duplicate-charge detection" explícitamente dentro de Payment and transaction analysis, uno de los 5 sub-casos del track que hoy no cubrimos. Con esto pasamos de cubrir 3 de 5 sub-casos a cubrir 4 de 5\.

Nada más. Con 19 horas, no hay margen para post-trigger credit risk workflow, WDK, Hacienda, RAG, ni multi-modelo. Si alguien propone sumar algo que no esté en esta lista, la respuesta por defecto es no.

### Cobertura de los 5 sub-casos oficiales del track (para el README)

| Sub-caso del brief | Cobertura |
| :---- | :---- |
| Invoice reconciliation (flagship) | ✅ Core del proyecto |
| Post-trigger credit risk workflow | ❌ Fuera de scope, flujo distinto |
| Payment and transaction analysis | ⚠️ Solo si se suma detección de duplicados |
| NLP-to-finance, generally | ✅ El motor de reglas es literalmente "expense receipts into a ledger", ejemplo textual del brief — citarlo así en el README |
| Multimodal document understanding | ✅ Cubierto (foto con mala luz es requisito del set de prueba); la parte de nota manuscrita queda fuera de scope a propósito |

No hace falta cubrir los 5 — el brief dice explícitamente que con el caso \#1 bien hecho ya se es competitivo. Cubrir 3-4 de 5 con evidencia real es mejor que forzar los 5 a medias.

---

## 11\. Requisitos de entrega (submission) — checklist final

**Responsable principal:** Jose Araya, con Danny apoyando en lo que se necesite y Juanpredev confirmando los detalles técnicos (permalinks, modelo, latencia).

- [ ] Repo público en GitHub con README  
- [ ] README explica qué se construyó, qué capabilities de QVAC se usaron, y por qué las reglas son determinísticas (no decisión del LLM) — mencionar explícitamente que el proyecto cubre "expense receipts into a ledger", el ejemplo textual de NLP-to-finance del brief del track  
- [ ] Links directos (permalinks) a las líneas exactas de código donde se llama a QVAC  
- [ ] Video demo grabado mostrando el flujo corriendo localmente, incluyendo un caso de baja confianza (edición en CapCut)  
- [ ] README aclara explícitamente que la inferencia corre local (no en Vercel ni ningún hosting)  
- [ ] Detalles del modelo usado, cuantización, hardware donde corrió, y latencia aproximada por request (medir tiempo real de una corrida, no estimarlo)  
- [ ] Instrucciones de setup que funcionen desde un clone limpio (probado por alguien que no escribió ese código)

---

## 12\. Recursos oficiales del SDK (consultar antes de inventar nada)

- Documentación general: [https://docs.qvac.tether.io/](https://docs.qvac.tether.io/)  
- Conceptos base: [https://docs.qvac.tether.io/introduction/](https://docs.qvac.tether.io/introduction/)  
- Requisitos de sistema y compatibilidad: [https://docs.qvac.tether.io/system-requirements/](https://docs.qvac.tether.io/system-requirements/)  
- Quickstart Python: [https://docs.qvac.tether.io/python-sdk/](https://docs.qvac.tether.io/python-sdk/)  
- Referencia de API: [https://docs.qvac.tether.io/reference/api/](https://docs.qvac.tether.io/reference/api/)  
- Troubleshooting: [https://docs.qvac.tether.io/troubleshooting/](https://docs.qvac.tether.io/troubleshooting/)  
- OCR: [https://docs.qvac.tether.io/ai-capabilities/ocr/](https://docs.qvac.tether.io/ai-capabilities/ocr/)  
- Text generation: [https://docs.qvac.tether.io/ai-capabilities/text-generation/](https://docs.qvac.tether.io/ai-capabilities/text-generation/)  
- Multimodal: [https://docs.qvac.tether.io/ai-capabilities/multimodal/](https://docs.qvac.tether.io/ai-capabilities/multimodal/)  
- Servidor HTTP compatible con OpenAI (plan B): [https://docs.qvac.tether.io/cli/http-server/](https://docs.qvac.tether.io/cli/http-server/)  
- Modelos en Hugging Face: [https://huggingface.co/qvac](https://huggingface.co/qvac)

**Presupuesto de RAM** (del brief oficial): un modelo 4B en cuantización Q4 necesita \~4GB de RAM — es el techo práctico en una laptop normal. El modelo se descarga una sola vez en el primer uso (\~2.5GB para un 4B). Confirmar esto en la Fase 0 antes de comprometerse a un modelo más grande.  
