---
doc_type: hackathon_solution_exploration
track: plata_sin_fronteras
sponsor: belo
status: proposals_not_approved
target_audience: dev_team_and_coding_agents
source_basis: original_strategy_document_and_belo_domain_knowledge
---

# Propuestas y Exploración Técnica — Plata sin fronteras (belo)

## 0. Estado del documento y decisión de track

### Track seleccionado

**Plata sin fronteras.**

El equipo ya seleccionó este track. La selección es una decisión confirmada y no está en evaluación.

Este documento reemplaza el enfoque original centrado en Banca Agéntica. Su objetivo es evaluar oportunidades y alternativas de solución dentro de Plata sin fronteras.

### Naturaleza de este documento

Este es un documento de exploración y diseño preliminar. Las propuestas, puntuaciones, arquitecturas, flujos y recomendaciones aquí descritos son hipótesis de trabajo derivadas del material fuente. **No son requisitos aprobados, decisiones de producto ni compromisos técnicos del equipo.**

El equipo debe seleccionar y validar el problema, usuario, alcance y solución antes de convertir cualquier propuesta en historias de usuario o tareas de implementación.

### Restricción crítica del track

El material fuente caracteriza Plata sin fronteras como un track de pagos, inclusión y seguridad que no permite agentes autónomos operando los fondos del usuario.

Esta caracterización debe confirmarse con el brief y las reglas oficiales. Hasta entonces, aplicar el criterio conservador:

- No diseñar ni implementar agentes que transfieran, conviertan, retiren, asignen o dispongan autónomamente de fondos.
- No permitir que un LLM invoque herramientas MCP de escritura o ejecución financiera.
- Separar claramente análisis, explicación, recomendación, simulación y ejecución.
- Mantener al usuario en control de cualquier operación financiera.
- No asumir que la confirmación de un clic vuelve admisible una función: verificar la regla concreta del track.
- No asumir que una herramienta MCP está permitida por el solo hecho de estar técnicamente disponible.

Las funcionalidades de lectura, consulta, simulación, preparación de información, alertas o asistencia también deben contrastarse con las reglas, permisos y condiciones del sponsor.

---

## 1. Objetivo de diseño

Identificar una solución que aporte valor tangible al movimiento de dinero entre países, mejore la experiencia de pagos, inclusión o seguridad y pueda demostrarse de extremo a extremo durante la hackatón.

La solución debe:

1. Resolver un problema concreto de un usuario identificable.
2. Estar alineada con Plata sin fronteras.
3. Usar IA cuando aporte una mejora demostrable, no como adorno.
4. Mantener una experiencia simple y comprensible, coherente con el principio «Si es complejo, no es belo».
5. Ser técnicamente viable dentro del tiempo y de los accesos disponibles.
6. Explicar con transparencia los datos, recomendaciones, límites y riesgos.
7. No atribuirse capacidades de belo que no hayan sido verificadas.

## 2. Criterios de diseño y evaluación

La rúbrica reproducida en el material de referencia es:

| Criterio | Peso |
|---|---:|
| Impacto en el reto | 30% |
| Innovación (IA con intención) | 20% |
| Viabilidad técnica end-to-end | 20% |
| Viabilidad de implementación (Sponsor-ready) | 20% |
| Presentación (Pitch/Demo) | 10% |

Confirmar que esta rúbrica corresponde al brief oficial de la edición y al track elegido.

### Principios de producto

- **Control del usuario:** la solución debe hacer comprensible qué está ocurriendo y qué puede hacer el usuario.
- **Claridad:** lenguaje cotidiano; evitar exponer jerga cripto, blockchain, MCP o detalles de infraestructura cuando no sean necesarios.
- **Transparencia:** explicar por qué se muestra una alerta o recomendación y qué datos la sustentan.
- **Seguridad por diseño:** minimizar datos, evitar acciones irreversibles y comunicar incertidumbre.
- **Utilidad transfronteriza:** priorizar un problema real relacionado con recibir, enviar, comprender o utilizar dinero entre países.
- **Alcance demostrable:** priorizar un flujo completo, verificable y coherente frente a una lista extensa de funcionalidades.

---

## 3. Oportunidades identificadas en el material de negocio

Las siguientes oportunidades provienen del contexto de belo y deben validarse con usuarios, reglas del reto y capacidades disponibles:

1. **Comprensión de costos y movimientos transfronterizos:** ayudar a entender montos, monedas, comisiones, conversiones, tiempos y destino de un pago.
2. **Visibilidad financiera para personas que reciben ingresos del exterior:** facilitar la comprensión y organización de ingresos, gastos y necesidades locales.
3. **Prevención de fraude e ingeniería social:** ayudar a reconocer señales de riesgo antes de que el usuario tome una decisión.
4. **Experiencia de pagos más accesible:** reducir la complejidad percibida de los flujos de pago internacionales.
5. **Brechas locales:** explorar necesidades concretas por país, sin prometer integraciones que no estén disponibles.
6. **Confianza y educación financiera:** explicar conceptos y consecuencias de forma sencilla, sin sustituir la decisión del usuario.

Estas oportunidades no son todavía problemas priorizados ni requisitos.

---

## 4. Propuesta 1 — belo Autopilot (reformulada como copiloto financiero)

### Concepto original

El documento de estrategia inicial proponía una tesorería agéntica «anti-pasamanos» para freelancers y trabajadores remotos. El usuario expresaría reglas como separar porcentajes de ingresos, reservar dinero para impuestos, convertir activos o enviar dinero a familiares. Un LLM convertiría esas instrucciones en políticas estructuradas, con simulación previa y niveles de autonomía.

### Reformulación para Plata sin fronteras

Explorar un **copiloto de organización financiera transfronteriza** que ayude al usuario a comprender sus ingresos y planificar el uso de su dinero, sin ejecutar operaciones financieras autónomas.

Posibles capacidades a evaluar:

- Resumir ingresos y movimientos a partir de datos permitidos.
- Clasificar movimientos y ayudar a identificar patrones.
- Permitir que el usuario describa objetivos en lenguaje natural.
- Traducir objetivos a un plan explicable de distribución presupuestaria.
- Simular escenarios y mostrar supuestos, costos y resultados estimados.
- Recordar obligaciones o metas financieras.
- Explicar opciones disponibles sin ejecutar transferencias ni conversiones.

### Flujo conceptual sin ejecución autónoma

1. El usuario consulta o proporciona información financiera mediante un mecanismo autorizado.
2. El sistema presenta un resumen de ingresos, gastos y compromisos.
3. El usuario expresa un objetivo, por ejemplo: «Quiero reservar parte de mis ingresos para impuestos».
4. La IA interpreta la intención y genera una propuesta estructurada.
5. Un componente determinista valida formato, datos y reglas de negocio.
6. El sistema explica la propuesta y permite simular escenarios.
7. El usuario decide qué hacer fuera del flujo automatizado, de acuerdo con las capacidades y reglas autorizadas.

**No asumir:** que el producto puede crear reglas recurrentes que ejecuten conversiones, transferencias o movimientos de fondos. Esa parte del diseño original queda fuera del alcance provisional.

### Valor potencial

- Reduce la carga mental de organizar ingresos internacionales.
- Ayuda a comprender el destino posible de los fondos.
- Puede aportar valor mediante análisis y simulación sin tomar control del dinero.

### Riesgos y preguntas

- ¿Qué datos financieros pueden consultarse oficialmente?
- ¿La lectura de saldos e historial está permitida en el track?
- ¿Se permite generar una propuesta personalizada basada en esos datos?
- ¿Qué precisión se espera de la clasificación y las proyecciones?
- ¿Cómo se explican supuestos, errores e incertidumbre?

---

## 5. Propuesta 2 — belo Sentinel (reformulada como asistente de seguridad)

### Concepto original

La propuesta inicial planteaba un guardián para la Tarjeta Lux que detectara pruebas gratuitas y suscripciones, alertara antes de renovaciones, congelara tarjetas automáticamente ante ciertos eventos y aplicara mecanismos de fricción ante señales de ingeniería social.

### Reformulación para Plata sin fronteras

Explorar un **asistente de prevención y comprensión de riesgos** que ayude al usuario a identificar movimientos o patrones potencialmente sospechosos y comprender qué medidas puede considerar.

Posibles capacidades a evaluar:

- Identificar patrones inusuales en datos autorizados.
- Detectar posibles cargos recurrentes o pruebas gratuitas, si los datos disponibles lo permiten.
- Explicar por qué un movimiento podría merecer atención.
- Mostrar alertas y recomendaciones preventivas.
- Ofrecer listas de verificación para reconocer ingeniería social.
- Guiar al usuario hacia los controles oficiales disponibles, sin ejecutar acciones de gestión de tarjeta desde el agente.

### Flujo conceptual sin control autónomo de fondos o tarjetas

1. Se reciben datos mediante una fuente autorizada o un conjunto de datos de demostración.
2. El sistema analiza señales y patrones.
3. Se genera una alerta con evidencia comprensible y nivel de incertidumbre.
4. El usuario revisa la información y recibe orientación.
5. Si desea actuar, utiliza los controles oficiales de belo disponibles para su cuenta.

### Valor potencial

- Prevención y detección temprana.
- Mayor comprensión de cargos y riesgos.
- Confianza mediante explicaciones claras y control del usuario.

### Riesgos y preguntas

- ¿Qué datos permiten identificar suscripciones o cargos recurrentes?
- ¿La lectura de transacciones está habilitada y permitida?
- ¿Qué falsos positivos serían aceptables?
- ¿Se permite analizar datos de tarjetas?
- ¿Qué acciones, si alguna, puede iniciar el producto sin salir de los límites del track?

**Fuera del alcance provisional:** congelamiento o descongelamiento automático de Tarjeta Lux, bloqueo automático de pagos y cualquier acción financiera ejecutada por el agente.

---

## 6. Propuesta 3 — belo Mesh (reformulada como planificación familiar transfronteriza)

### Concepto original

La propuesta inicial planteaba un mediador de finanzas familiares entre países. Un fondo compartido permanecería en USDT; familiares solicitarían dinero por chat o voz; el agente validaría presupuestos, convertiría fondos a moneda local y transferiría al belotag del familiar.

### Reformulación para Plata sin fronteras

Explorar una **herramienta de coordinación y transparencia para gastos familiares transfronterizos**, sin custodia, transferencia ni conversión autónoma de fondos.

Posibles capacidades a evaluar:

- Registrar objetivos y presupuestos familiares.
- Permitir solicitudes de gasto con motivo y categoría.
- Mostrar el estado de solicitudes y acuerdos.
- Simular cuánto representaría un gasto en distintas monedas usando tasas verificadas o datos de demostración claramente identificados.
- Explicar costos y pasos de un posible envío.
- Mantener un registro informativo de decisiones y compromisos.

### Valor potencial

- Mejora la coordinación entre familiares en distintos países.
- Da visibilidad sobre necesidades y compromisos.
- Puede ayudar a comprender el costo de enviar dinero.

### Riesgos y preguntas

- ¿Existe un usuario y problema suficientemente concreto para el MVP?
- ¿Cómo se gestiona consentimiento y privacidad entre familiares?
- ¿Qué datos de tipo de cambio pueden utilizarse?
- ¿El flujo puede demostrarse sin simular capacidades inexistentes de belo?

**Fuera del alcance provisional:** fondos familiares custodiados por un agente, conversión Just-in-Time y transferencias automáticas a belotags.

---

## 7. Matriz comparativa preliminar

La matriz original asignaba puntuaciones a Autopilot, Sentinel y Mesh bajo el enfoque de Banca Agéntica. Esas puntuaciones no deben trasladarse como si fueran válidas para Plata sin fronteras.

La siguiente matriz reemplaza la puntuación prematura por una evaluación cualitativa inicial. Debe actualizarse después de validar reglas, usuarios, datos e integraciones.

| Criterio | Autopilot copiloto | Sentinel seguridad | Mesh coordinación |
|---|---|---|---|
| Relación con pagos transfronterizos | Media/alta, según alcance | Media, depende de cargos y tarjeta | Alta, si se valida el caso familiar |
| Inclusión y comprensión | Alta | Media/alta | Alta |
| Seguridad | Media | Alta | Media |
| Necesidad de IA | Interpretación, clasificación y simulación | Detección de patrones y explicación | Asistencia conversacional y organización |
| Dependencia de datos de belo | Media/alta | Alta | Media |
| Riesgo de exceder el track | Medio si se añaden automatizaciones | Alto si se automatiza el control de tarjeta | Alto si se ejecutan conversiones o transferencias |
| Viabilidad en el tiempo de hackatón | Pendiente de validar | Pendiente de validar | Pendiente de validar |

No declarar una propuesta ganadora hasta confirmar el brief oficial, acceso a datos/herramientas, complejidad de implementación y evidencia del problema.

---

## 8. Alternativas y componentes reutilizables

No limitar el análisis a las tres propuestas originales. Considerar soluciones más acotadas si resuelven mejor el reto.

Componentes que podrían reutilizarse, sujetos a validación:

- Interfaz conversacional para explicar pagos y movimientos.
- Analizador de costos y escenarios de envío.
- Simulador de conversión con tasas verificadas o datos sintéticos etiquetados.
- Detector explicable de patrones sospechosos.
- Asistente para entender conceptos y pasos de pagos internacionales.
- Panel de seguimiento y trazabilidad informativa.
- Herramienta de planificación de ingresos y gastos para personas que reciben dinero del exterior.

Cada alternativa debe vincularse con un usuario, una necesidad, un flujo demostrable y un criterio de evaluación.

---

## 9. Arquitectura técnica candidata

La arquitectura debe seleccionarse después de definir el MVP y verificar los recursos oficiales. El siguiente esquema es una referencia, no una decisión tecnológica.

```text
[Frontend]
  ├── Experiencia mobile-first
  ├── Resumen / alertas / simulaciones
  └── Explicaciones y control del usuario
          |
          | API
          v
[Backend]
  ├── Orquestación de casos de uso
  ├── Validación determinista
  ├── Reglas de negocio
  ├── Registro de auditoría
  └── Adaptadores de datos autorizados
          |
          +--------------------+
          |                    |
          v                    v
[IA / LLM]              [Fuentes de datos]
  ├── Interpretación      ├── MCP, si está permitido
  ├── Clasificación       ├── API oficial, si existe
  └── Explicación         └── Datos sintéticos para demo
```

### 9.1 Principios de arquitectura

- El LLM no es una fuente de verdad ni un motor de autorización.
- La validación de datos, reglas y permisos debe ser determinista.
- Las respuestas deben identificar datos faltantes y nivel de incertidumbre.
- Las herramientas externas deben estar detrás de adaptadores con permisos mínimos.
- Las operaciones de escritura financiera no deben formar parte del flujo autónomo.
- Los datos sintéticos deben estar claramente identificados en la demo.
- Registrar eventos relevantes sin almacenar información sensible innecesaria.

### 9.2 Stack candidato del documento original

El documento original proponía:
- Frontend: Next.js y Tailwind, con enfoque mobile-first.
- Backend: Node.js/TypeScript o Python FastAPI.
- LLM con salidas estructuradas.
- Motor determinista de políticas.
- Conector MCP de belo.
- Simulador de eventos para demostración.

Estos elementos siguen siendo opciones técnicas, no decisiones. Seleccionar el stack según experiencia del equipo, tiempo, SDKs disponibles y requisitos del sponsor.

### 9.3 Uso de MCP

Antes de integrar MCP, verificar:

1. Acceso efectivo del equipo.
2. Catálogo real de herramientas.
3. Permisos de lectura y escritura.
4. Autenticación y manejo de credenciales.
5. Límites, datos disponibles y entorno sandbox.
6. Condiciones de uso en Plata sin fronteras.

Priorizar únicamente capacidades expresamente permitidas y necesarias para el MVP. No invocar herramientas de escritura financiera desde el LLM. La disponibilidad técnica no equivale a autorización del track.

---

## 10. Seguridad, privacidad y confianza

Requisitos preliminares para evaluar y convertir en requisitos formales cuando se conozca el MVP:

- Minimización de datos personales y financieros.
- Protección de credenciales y secretos fuera del repositorio.
- Separación entre datos reales, datos de prueba y datos sintéticos.
- Validación de entradas y salidas estructuradas del LLM.
- Defensa frente a prompt injection en datos externos.
- Registro de decisiones relevantes y errores.
- Explicabilidad de alertas y recomendaciones.
- Manejo de incertidumbre y posibilidad de que el modelo se equivoque.
- Ninguna operación financiera autónoma.
- Revisión de permisos antes de cualquier integración.
- No exponer información de un usuario a otros participantes o miembros familiares sin consentimiento.

La lista es una base de análisis, no una certificación de cumplimiento.

---

## 11. Opciones de MVP para evaluación

No seleccionar todavía una opción como alcance definitivo. Evaluar, como mínimo:

### Opción A — Copiloto de ingresos internacionales

- Resumen de ingresos y movimientos.
- Interpretación de objetivos financieros.
- Plan sugerido y simulación.
- Explicación de supuestos y resultados.

### Opción B — Asistente de seguridad de pagos

- Análisis de movimientos de demostración o datos autorizados.
- Detección de patrones sospechosos o recurrentes.
- Alertas explicables.
- Guía de prevención y próximos pasos controlados por el usuario.

### Opción C — Planificador de gastos transfronterizos

- Registro de una necesidad o solicitud.
- Conversión informativa con tasa identificada.
- Estimación de costo y desglose.
- Seguimiento del estado informativo de la solicitud.

### Condiciones para elegir

- Evidencia de que el problema existe y es relevante.
- Encaje explícito con Plata sin fronteras.
- Flujo end-to-end realizable en el tiempo disponible.
- Acceso real a datos y herramientas.
- Demo robusta sin depender de operaciones financieras reales.
- Capacidad de explicar claramente el valor diferencial de la IA.

---

## 12. Estrategia de demo

La demo debe mostrar un flujo completo y comprensible. Si no hay acceso a un entorno oficial, usar datos sintéticos claramente rotulados.

Secuencia sugerida:

1. Presentar al usuario y el problema transfronterizo.
2. Mostrar el dato o evento que inicia el flujo.
3. Mostrar cómo el sistema interpreta o analiza la información.
4. Explicar el resultado, recomendación o alerta.
5. Mostrar los supuestos, límites y control que conserva el usuario.
6. Cerrar con el impacto y la viabilidad de la solución.

No simular una integración real ni afirmar que una operación se ejecutó si solo se mostró una simulación.

---

## 13. Pitch y comunicación

La narrativa debe partir del problema del usuario y del track Plata sin fronteras. Evitar presentar el proyecto como una solución de Banca Agéntica o centrar el pitch en autonomía financiera.

Una estructura posible:

1. Problema concreto de pagos, inclusión o seguridad.
2. Usuario afectado y contexto transfronterizo.
3. Solución propuesta y flujo principal.
4. Papel específico de la IA.
5. Control, transparencia y seguridad.
6. Demo funcional.
7. Impacto y posibilidad de integración con el ecosistema belo.

No utilizar métricas de impacto, ahorro o rendimiento sin fuente y método de cálculo verificables.

---

## 14. Decisiones pendientes del equipo

Estas preguntas deben resolverse antes de crear tareas de implementación:

1. ¿Cuál es el problema prioritario que el equipo quiere resolver?
2. ¿Quién es el usuario principal y en qué país o corredor opera?
3. ¿Qué evidencia respalda que el problema es importante?
4. ¿Qué reglas oficiales aplican a IA, agentes, consultas, preparación de operaciones y ejecución?
5. ¿Qué herramientas MCP están disponibles y permitidas?
6. ¿Se dispone de datos reales, sandbox o únicamente datos de demostración?
7. ¿Qué propuesta ofrece el mejor equilibrio entre impacto y viabilidad?
8. ¿Qué stack y arquitectura puede entregar el equipo con calidad dentro del plazo?
9. ¿Qué queda explícitamente fuera del MVP?
10. ¿Qué criterios objetivos demostrarán que el MVP funciona?

Registrar las respuestas aprobadas en `memory/DECISIONS.md`. No inferir consenso a partir de comentarios individuales.

---

## 15. Fuentes, trazabilidad y clasificación de conocimiento

Al convertir este documento en requisitos o tareas, clasificar cada afirmación:

- **SOURCE:** aparece explícitamente en los documentos de referencia.
- **OFFICIALLY_VERIFIED:** contrastada con el brief, documentación o canal oficial; incluir referencia verificable.
- **TEAM_DECISION:** decisión acordada explícitamente por el equipo.
- **PROPOSAL:** idea o alternativa todavía no aprobada.
- **INFERENCE:** conclusión derivada de información disponible.
- **UNKNOWN:** información que aún no se conoce.

La selección de **Plata sin fronteras** es `TEAM_DECISION`.

Las propuestas Autopilot, Sentinel y Mesh son `PROPOSAL`. La descripción de las restricciones del track reproducida del material fuente es `SOURCE` hasta que se contraste con las reglas oficiales.

No elevar una propuesta, inferencia o afirmación de fuente a decisión o hecho oficialmente verificado sin evidencia.

---

## 16. Referencias de origen

Este documento se elaboró a partir de:

1. **Estrategia y Propuestas Técnicas — Track: Banca Agéntica (belo).** Documento original de exploración; sus propuestas y puntuaciones no se consideran aprobadas.
2. **belo — Base de Conocimiento (Negocio y Arquitectura Técnica).** Documento de contexto de negocio y capacidades descritas; los datos y capacidades requieren verificación independiente cuando se utilicen como fundamento de implementación o comunicación pública.

Conservar los documentos originales sin modificaciones en el repositorio como material de trazabilidad. Esta versión corregida debe ser la referencia de trabajo para la exploración de soluciones de Plata sin fronteras.
