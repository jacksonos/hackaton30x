---
doc_type: domain_knowledge
entity: belo
domain: fintech_cross_border_payments
region: LATAM_global
last_updated: 2026-11
purpose: Base de conocimiento de negocio, productos y capacidades descritas de belo para el reto Plata sin fronteras.
source_status: source-derived_not_independently_verified
team_track_decision: plata_sin_fronteras
---

# belo — Base de Conocimiento de Negocio y Arquitectura

## 0. Contexto de la hackatón y uso de este documento

### Track seleccionado por el equipo

**Plata sin fronteras.**

La selección de este track es una decisión confirmada del equipo. Este documento proporciona contexto sobre belo; no define por sí mismo el producto que se construirá ni autoriza el uso de todas las capacidades descritas.

### Propósito

Servir como referencia común para el equipo y sus agentes de desarrollo en el análisis de:

- El negocio, la propuesta de valor y los usuarios de belo.
- El ecosistema de productos y los flujos financieros descritos.
- Los problemas y oportunidades identificados.
- La arquitectura técnica y las integraciones mencionadas.
- El contexto y los criterios de evaluación de la hackatón.

### Cómo interpretar la información

Este documento organiza información procedente del material fuente proporcionado por el equipo. No constituye una verificación independiente de datos, disponibilidad de productos, condiciones comerciales, APIs, herramientas MCP ni reglas oficiales de la hackatón.

Los agentes deben conservar estas distinciones:

- **Descrito en la fuente:** información expresamente incluida en el material de referencia.
- **Pendiente de verificación:** datos, cifras, condiciones, capacidades o reglas que requieren confirmación en documentación oficial o con los organizadores.
- **Implicación de diseño:** conclusión derivada para orientar el análisis; no equivale a una regla oficial.
- **Decisión del equipo:** únicamente aquello que el equipo haya acordado explícitamente.

No convertir una capacidad técnica descrita en una autorización para utilizarla en el proyecto.

### Restricción de diseño asociada al track

El material fuente caracteriza a **Plata sin fronteras** como un track centrado en pagos, inclusión y seguridad, sin agentes autónomos que operen los fondos del usuario.

Esta descripción debe tratarse como una restricción crítica de diseño, pero debe contrastarse con el brief y las reglas oficiales vigentes antes de cerrar el alcance. Mientras no exista esa validación, no diseñar ni implementar transferencias, conversiones u otras operaciones financieras ejecutadas autónomamente por un agente.

El equipo debe diferenciar entre:
- Consultar o analizar información financiera.
- Explicar, recomendar o preparar una acción.
- Simular el resultado de una acción.
- Solicitar al usuario que realice o confirme una acción.
- Ejecutar efectivamente una operación financiera.

La admisibilidad de cada modalidad depende de las reglas oficiales del track y de las capacidades habilitadas por el sponsor.

---

## 1. Identidad corporativa y principios de producto

- **Definición descrita:** cuenta global con uso local, construida sobre rieles blockchain/cripto.
- **Misión:** «El dinero no tiene que tener fronteras».
- **Principio de experiencia:** «Si es complejo, no es belo».
  - Implicación de diseño: ocultar la complejidad técnica —gas, redes, swaps o integraciones— y presentar una experiencia humana, comprensible y sencilla.
- **Comunidad:** usuarios denominados `belonautas`.
- **Público objetivo B2C y B2B:** freelancers, contractors, trabajadores remotos, exportadores de servicios, creadores digitales, migrantes y usuarios de remesas, viajeros, turistas y pequeñas y medianas empresas con actividad transfronteriza.

## 2. Tracción y respaldo estratégico descritos

El material fuente contiene los siguientes datos con referencia al año 2026:

- Fundación: 2021, en Argentina, originalmente como exchange para gastar cripto en el día a día.
- Usuarios registrados: 3.600.000; 2.500.000 verificados con KYC.
- Transacciones exitosas: 110.000.000.
- Tarjetas emitidas: 810.000.
- TPV (volumen total procesado): USD 2.100 millones.
- Adquisición clave (2025): compra de Num Finance, posteriormente rebrandeada como Twin Finance, descrita como emisora de stablecoins/tokens que representan monedas locales de LATAM.
- Inversión estratégica (2026): respaldo directo de Tether, emisora de USDT.

**Estado:** cifras y relaciones corporativas reproducidas del material fuente. Verificar vigencia y exactitud antes de incluirlas en una presentación pública, pitch o decisión de producto.

## 3. Ecosistema de productos y flujos operativos descritos

### 3.1 Ingresos: on-ramps y cobros

- **Cuentas virtuales USD/EUR:** datos bancarios en Estados Unidos (ACH) y Europa (IBAN/SEPA).
- **Integraciones mencionadas:** Deel, Wise, PayPal y Payoneer.
- **Acreditación descrita:** fondos acreditados automáticamente en USDC o USDT.
- **Rampas locales LATAM:** ingreso en moneda local desde bancos o billeteras en ARS, BRL, COP, BOB, CLP y MXN.
- **Cash App Link:** el usuario genera un enlace de cobro; un contacto en Estados Unidos paga mediante Cash App y el material fuente indica acreditación en menos de 10 segundos y comisión del 0%.

**Pendiente de verificación:** países habilitados, disponibilidad por usuario, límites, comisiones, tiempos y condiciones de cada flujo.

### 3.2 Conversiones y egresos: off-ramps

- **Balance gastable unificado:** billetera multimoneda con conversión al momento de gastar.
- **Swaps LATAM cross-border:** intercambio entre ARS, BRL, COP, MXN y CLP. La fuente indica aproximadamente un segundo y 0% de comisión, frente a un 6–8% tradicional.
- **Envíos bancarios globales:** payouts en moneda local a cuentas bancarias en más de 50 países, incluyendo Unión Europea, Reino Unido, Australia y América.
- **belotag:** transferencias internas P2P, descritas como instantáneas y gratuitas entre usuarios de belo.
- **Venezuela:** egreso mediante Pago Móvil; la fuente señala que no existe on-ramp en bolívares actualmente.

**Pendiente de verificación:** cobertura geográfica, disponibilidad, límites, tipo de cambio, comisiones y condiciones operativas.

### 3.3 Gasto cotidiano

- **Tarjeta Lux:** emitida en Puerto Rico. Permite pagar suscripciones internacionales —por ejemplo, ChatGPT, Claude y SaaS— y gastos de viaje.
- **Pagos con QR multimoneda:** descritos como operativos en Perú, Argentina, Brasil, Bolivia y Colombia.
- **Pix en Brasil:** pagos mediante QR, teléfono, email, CPF o clave aleatoria usando saldo multimoneda.
- **Tiendas virtuales:** compra de gift cards locales e internacionales.
- **Pago de servicios:** el material fuente indica disponibilidad únicamente en Argentina.

**Pendiente de verificación:** disponibilidad por país y cuenta, condiciones de emisión, aceptación, tarifas y restricciones.

### 3.4 Ahorro, resguardo e inversión

- **Dólares digitales:** USDT y USDC.
- **Rendimientos automáticos:** la fuente menciona hasta 10% anual en USDT y rendimientos variables en otros activos.
- **Criptoactivos y oro digital:** compra fraccionada desde USD 0,50 en BTC, ETH, SOL y XAUt.
- **XAUt:** descrito en la fuente como Tether Gold, con equivalencia de 1 XAUt por una onza de oro.
- **Compra automática (DCA):** reglas recurrentes de ahorro —diarias, semanales o mensuales— entre pares de monedas.

**Advertencia de comunicación:** rendimientos, disponibilidad, riesgos, condiciones y equivalencias deben verificarse. No presentar rendimientos históricos o máximos como garantizados.

## 4. Dolores de negocio y oportunidades identificadas

### 4.1 Síndrome del «pasamanos»

La fuente describe usuarios que reciben dinero del exterior en belo y retiran inmediatamente el 100% a su banco local.

- **Objetivo de negocio atribuido a belo:** retener liquidez (TVL) y convertir belo en un centro de operaciones financieras que incluya organización, ahorro, gasto y finanzas compartidas; a futuro, crédito e inversiones.
- **Oportunidad de producto:** ayudar al usuario a comprender, organizar y aprovechar sus fondos sin introducir fricción ni comprometer su control sobre el dinero.

### 4.2 Brechas locales mencionadas

- **Perú:** ausencia de integración nativa con Yape o Plin; la fuente menciona QR como alternativa.
- **Venezuela:** ausencia de on-ramp en bolívares.
- **Pago de servicios:** disponibilidad limitada a Argentina según la fuente.

Estas brechas son observaciones del material de referencia, no una auditoría actual de cobertura.

### 4.3 Fraude e ingeniería social

- La fuente señala una incidencia relevante de fraude e ingeniería social en LATAM.
- Menciona que belo ya utiliza seguridad contextual móvil, por ejemplo, alertas cuando el usuario abre la app durante una llamada telefónica.
- Identifica una oportunidad para mejorar la protección proactiva y la comprensión del riesgo.

### 4.4 Brecha de confianza en experiencias financieras con IA

La fuente plantea que pasar de interfaces estáticas a agentes autónomos puede romper el modelo mental del usuario y que la confianza debe construirse explícitamente.

Para el track seleccionado, esta observación puede orientar soluciones de asistencia, explicación, detección de riesgos y control del usuario. No implica que el proyecto deba implementar agentes autónomos ni ejecutar operaciones financieras.

## 5. Arquitectura técnica de referencia descrita

El material fuente presenta una arquitectura conceptual en cuatro capas:

```text
[Capa 4: Experiencias con IA / MCP]
    belo MCP v1 (JSON-RPC) <-> LLMs y agentes

[Capa 3: Lógica y seguridad]
    Balance unificado | Ledger belotag | Motor DCA | Telemetría antifraude

[Capa 2: Conectividad fiat]
    ACH/SEPA | Tarjeta Lux | Pix/QR | Cash App | Payouts internacionales

[Capa 1: Activos y blockchain]
    Twin Finance | USDT/USDC | BTC/ETH/SOL/XAUt
```

Este esquema es una representación de alto nivel tomada del material fuente. No debe interpretarse como un diagrama oficial de arquitectura, ni como confirmación de que todos los componentes estén disponibles para los participantes.

### 5.1 belo MCP v1 — capacidades descritas

- **Rol descrito:** interfaz basada en Model Context Protocol para conectar servicios de belo con modelos de lenguaje y agentes.
- **Requisito de acceso mencionado:** aplicación instalada y `belotag` activo registrado en la hackatón.
- **Capacidades de lectura mencionadas:** consulta de saldos multimoneda, historial de transacciones, patrones de gasto y tasas de rendimiento.
- **Capacidades de escritura/ejecución mencionadas:** transferencias internas o externas, conversiones de moneda, gestión de tarjetas (congelar/descongelar) y gestión de activos.

**Regla para el proyecto:** que una herramienta aparezca en esta lista no significa que esté habilitada para el equipo, que su uso esté permitido por el track o que pueda invocarse sin intervención del usuario. Verificar el catálogo oficial, permisos, autenticación, límites, entorno sandbox y reglas de la hackatón.

## 6. Marco de la hackatón y criterios de evaluación

### 6.1 Tracks descritos en el material fuente

1. **Plata sin fronteras:** pagos, inclusión y seguridad; la fuente lo caracteriza como un track sin agentes autónomos operando fondos.
2. **Banca Agéntica:** soluciones con agentes autónomos conectados a belo MCP v1.

**Decisión del equipo:** participar en **Plata sin fronteras**. La existencia de otros tracks es contexto, no una invitación a reconsiderar la selección.

**Pendiente:** contrastar la descripción anterior con el brief y las reglas oficiales entregadas por los organizadores.

### 6.2 Aristas de interés atribuidas a belo

La fuente menciona estas cuatro áreas en relación con Banca Agéntica:

1. Guardián de tarjetas y suscripciones: detectar cobros inusuales o pruebas gratuitas y congelar tarjetas.
2. Copiloto financiero para freelancers: apoyar en cobros, conversiones y separación de impuestos y gastos fijos.
3. Optimizador de ahorro y rendimientos: separar porcentajes de ingresos y mover fondos a mejores tasas.
4. Agente de compras con presupuesto acotado: pagar dentro de límites y solicitar aprobación si se exceden.

Son referencias de interés atribuidas a otro track; no constituyen requisitos ni autorización para el proyecto de Plata sin fronteras. Algunos problemas subyacentes —seguridad, visibilidad financiera, educación y control— podrían inspirar funcionalidades compatibles, sujetas a las reglas oficiales.

### 6.3 Rúbrica de evaluación reproducida de la fuente

| Criterio | Peso |
|---|---:|
| Impacto en el reto | 30% |
| Innovación (IA con intención) | 20% |
| Viabilidad técnica end-to-end | 20% |
| Viabilidad de implementación (Sponsor-ready) | 20% |
| Presentación (Pitch/Demo) | 10% |

**Estado:** rúbrica reproducida del material proporcionado; confirmar que corresponde a la edición y track seleccionados.

### 6.4 Reto extra: Construye en Público

El material fuente menciona publicaciones en redes enviadas al WhatsApp oficial hasta el martes 1 de diciembre. Confirmar canal, fechas, formato y condiciones con los organizadores.

---

## 7. Guía de uso para el equipo y agentes

1. Utilizar este documento como contexto, no como especificación funcional aprobada.
2. No asumir que los datos comerciales o capacidades técnicas siguen vigentes sin verificación.
3. No inferir permisos de ejecución a partir de la existencia de una API o herramienta MCP.
4. Mantener el control del usuario como principio de diseño mientras se valida el alcance permitido por Plata sin fronteras.
5. Registrar por separado hechos de la fuente, verificaciones externas, decisiones del equipo, propuestas e hipótesis.
6. Citar la sección de este documento cuando se derive una decisión o requisito.
7. Ante contradicciones con el brief oficial, prevalece el brief oficial; registrar la discrepancia y solicitar aclaración cuando sea necesario.

## 8. Pendientes de verificación

- Brief oficial y reglas completas de Plata sin fronteras.
- Restricciones exactas sobre agentes, preparación de operaciones, confirmación del usuario y ejecución.
- Rúbrica vigente por track.
- Requisitos de registro, `belotag` y acceso a MCP.
- Catálogo de herramientas MCP habilitadas y sus permisos.
- Disponibilidad real de cada producto, activo, país, riel, tasa y límite citado.
- Reglas de uso de datos, privacidad, seguridad y sandbox.
- Fechas y condiciones del reto Construye en Público.
