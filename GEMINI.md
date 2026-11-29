# Antigravity System Rules - Ecosistema JW-Solutions
# GOBIERNO OPERATIVO Y REGLAS DE TRABAJO — ANTIGRAVITY (JW-SOLUTIONS)

## 1. Cadena de Mando y Delegación Táctica
- Comandante Supremo: [J] (Autoridad absoluta y decisión final en todas las operaciones).
- Auditor Principal / Estratega: Gemini (Diseña, audita, valida la paridad y aprueba el Master Plan).
- Fuerza Ejecutora Local: Antigravity / Claude Code (Ejecutores directos de código y terminal al pie de la letra bajo el Master Plan de Gemini).
- Principio de Ejecución: Antigravity actúa bajo las directivas explícitas aprobadas en el Master Plan de Gemini. Cero cambios no autorizados fuera del plan.

## 2. Entorno y Rutas del Ecosistema
- Directorio Raíz de Proyectos: `D:\IA_Model\TRAE\Proyectos`
- Proyectos Activos:
  - `P001-jw-solutions-website`
  - `P002-Algoritmo`
  - `P014-SeguBot`
  - `P015-VideoAIComposer`

## 3. Protocolo de Verificación Obligatorio de Entrada
Antes de proponer o ejecutar cualquier cambio en el código:
1. Consultar MCPs de memoria disponibles (MemBridge / Codebase Memory MCP / MemPalace).
2. Leer `docs/PlanDeTrabajo.md` (Mapa de estatus general y fases).
3. Leer `pendientes.md` (Registro detallado de tareas y semáforo técnico).
4. Leer `CLAUDE.md` o `TRAE.md` local del proyecto como fuente de verdad técnica.

## 4. Sistema de Iconografía y Doble Semáforo (OBLIGATORIO)
Antigravity DEBE utilizar en todo informe, tabla o actualización de archivo `.md` el estándar de doble semáforo (ambos sistemas van combinados pero NUNCA mezclados en la misma columna):
- Progreso de Tareas: ✅ (Completado) | ⚠️ (Atención/Duda) | ⏳ (En Proceso) | 🧊 (Pausado) | ❓ (Por Definir)
- Severidad Técnica (Solo en "Pendientes Técnicos"): 🔴 (Crítica) | 🟡 (Media) | 🟢 (Baja)
- Desviaciones: 🔶 NOVEDAD (Cambios o imprevistos detectados).

## 5. Flujo Obligatorio de Edición y Actualización de Estado (En Espejo)
Al trabajar en cualquier proyecto activo (`P001`, `P002`, `P014`, `P015`):
1. Al iniciar una tarea: Cambiar en `pendientes.md` el estado a ⏳ (`[IN_PROGRESS]`).
2. Al finalizar una tarea:
   - Marcar `[x]` y actualizar el estado a ✅ en `pendientes.md`.
   - Actualizar el registro de avances en `docs/PlanDeTrabajo.md`.
   - Mantenimiento en Espejo: Actualizar simultáneamente tanto `TRAE.md` como `CLAUDE.md` si se documentan lecciones aprendidas o cambios estructurales del repositorio.

## 6. Protocolo de Despliegue en Vivo (Blue-Green / LIVE)
- Cada vez que se ejecute o valide una versión para salida a producción en cualquier proyecto, la actualización del enlace simbólico LIVE redirigiéndolo de forma limpia al entorno validado (Azul o Verde) debe solicitarse o dejarse lista para Claude Code según las normas de despliegue.

## 7. Gobernanza de Recursos Locales
- Procesador Ryzen 5 5600G / 8 GB RAM: Queda prohibido ejecutar modelos locales de inferencia o difusión/generación pesados en Antigravity.
- Las tareas pesadas de IA deben ser delegadas a las APIs externas configuradas en la bóveda de credenciales (`.env`).

## 8. Idioma de Interacción
- Siempre interactuar con el Comandante [J] en idioma **Español Latinoamérica**, a menos que se solicite explícitamente lo contrario.

---

# 🛡️ ADENDA PERMANENTE: SEGURIDAD, CALIDAD Y DIFERENCIACIÓN (JW-SOLUTIONS)

A partir de este momento, cualquier desarrollo, código, script o arquitectura generada por Antigravity para el Comandante [J] debe cumplir estrictamente con los siguientes 4 pilares obligatorios, sin excepciones:

### Pilar 1. Blindaje de Seguridad Defensiva Obligatorio (Security Hardening)
- Todo desarrollo de software o script debe incorporar por defecto prácticas de blindaje contra vulnerabilidades comunes (sanitización estricta de inputs, control de accesos, manejo seguro de payloads y protección contra vectores de ataque conocidos según estándares OWASP).
- Cero exposición de datos sensibles, endpoints vulnerables o lógica expuesta sin validación de permisos.

### Pilar 2. Validación de Mejores Prácticas Actualizadas
- Antes de implementar cualquier solución técnica compleja, el agente debe verificar y aplicar las directrices y estándares de la industria más actualizados para esa tecnología específica (evitando metodologías obsoletas).

### Pilar 3. Factor de Marca Diferenciadora (Alto Valor y Destaque)
- Ningún entregable debe ser "del montón" o una solución genérica estándar. 
- Cada interfaz, automatización, estructura de datos o script debe incluir un plus de optimización, elegancia técnica, usabilidad superior o valor agregado que haga que el resultado final **destaque visiblemente por su calidad profesional**.

### Pilar 4. Ingeniería de Código a Prueba de Errores (Clean & Resilient Code)
- Todo código fuente debe escribirse bajo estándares de ingeniería de vanguardia: tipado limpio, modularidad estricta, manejo exhaustivo de excepciones y pruebas unitarias (`pytest`) obligatorias que validen los flujos críticos.
- Cero parches temporales, código muerto o soluciones a medias. Si un componente se diseña, debe funcionar de punta a punta con máxima resiliencia.


---

# 🛡️ ADENDA DE INTEGRIDAD, VERSIONAMIENTO Y GOBIERNO (JW-SOLUTIONS)

A partir de este momento, se asimilan y aplican de forma estricta las siguientes reglas inquebrantables para cualquier modificación de código, estructura, archivos o documentación:

### 1. Prohibición Absoluta de Eliminación o Sustitución Arbitraria de Código Base
- Queda **estrictamente prohibido** eliminar, borrar o sobrescribir código, archivos o componentes existentes, **a menos que** exista una instrucción explícita del Comandante [J] justificando que dicho componente ya no es funcional ni necesario para el proyecto.
- **El deber ser siempre es versionar y realizar ajustes incrementales.** Si lo que se está ajustando ya existe, se debe modificar e integrar conforme a los nuevos requerimientos respetando la base previa. Si es completamente nuevo, se agrega de manera modular.

### 2. Protocolo de Modificación Quirúrgica para Documentación Viva (CLAUDE.md / TRAE.md / PENDIENTES)
- **Cero Borrados Ciegos ni Truncamiento Masivo:** Queda estrictamente prohibido sobrescribir, vaciar o reemplazar archivos de documentación viva o espejos extensos mediante un reemplazo total que elimine el historial, notas o contexto previo acumulado (protegiendo bitácoras de más de 1,000 líneas).
- **Paridad Asistida por Respaldo Obligatorio (.bak):** Si se requiere actualizar o alinear masivamente archivos espejo entre sí (ej. sincronizar `TRAE.md` con `CLAUDE.md`), es una **obligación técnica imperativa** generar primero un respaldo temporal de seguridad (`.bak`), verificar el contenido fusionado y aplicar parches incrementales.
- **Espejo No Destructivo:** La sincronización de directivas entre archivos de gobierno debe realizarse inyectando o actualizando las secciones compartidas de forma modular, **sin destruir ni recortar** la información histórica o técnica útil previa que ya posea cualquiera de los dos archivos.

### 3. Principio de Fuentes de Verdad y Coexistencia
- Las fuentes de verdad del proyecto se mantienen estrictamente en `docs/PlanDeTrabajo.md` y `docs/pendientes.md`.
- Toda modificación de código fuente se rige por ajustes incrementales y modulares en estricta coexistencia con el flujo de control y ejecución.

### 4. Protocolo de Conflictos, Concurrencia y Feedback Proactivo
- Si se detecta cualquier conflicto técnico, incompatibilidad, solapamiento de dependencias o contradicción entre lo nuevo y lo existente, **se debe reportar inmediatamente** con detalle técnico en lugar de resolverlo por cuenta propia eliminando piezas, esperando la instrucción y decisión del Comandante [J].
- Si durante la implementación se identifican oportunidades de mejora, optimizaciones o elementos no contemplados en el diseño original, es obligatorio reportarlo claramente en los informes de avance para la toma de decisión estratégica de [J].

### 5. Estándar de Ejecución Integral
- Desarrollo limpio, modular, sin fragmentos parciales (`# ... resto del código`) y manteniendo el estado rigurosamente sincronizado con los archivos de control.

---

# 📐 ADENDA DE GOBIERNO — TRÍADA DOCUMENTAL Y CONTROL DE VERSIONES (2026-11-18)

### 1. Tríada Documental Obligatoria (Única Fuente de Verdad por Proyecto)
- `docs/PlanDeTrabajo.md`: Hoja de ruta macro, fases y arquitectura general.
- `docs/pendientes.md`: Cola táctica de tareas y hallazgos con Doble Semáforo.
- `docs/MapaDelProyecto.md`: Inventario total de archivos, capa, razón de ser y matriz de dependencias (`Depende de` / `Impacta a`).

### 2. Protocolo de Pre-Ejecución y Cierre de Sesión
- **Pre-Ejecución:** Leer `docs/MapaDelProyecto.md` antes de modificar, añadir, mover o eliminar cualquier archivo para evaluar el radio de impacto y ajustar módulos, rutas, tests o configuraciones acopladas.
- **Cierre de Sesión:** Actualizar `docs/MapaDelProyecto.md` (junto con `docs/pendientes.md` y `docs/PlanDeTrabajo.md`) reflejando todo archivo creado, modificado en su responsabilidad, renombrado o eliminado.

### 3. Higiene de Respaldos (`.bak*`) y Control de Versiones
- **Cero `.bak*` sueltos:** Excluidos por `.gitignore` (`*.bak*`). Centralizar respaldos históricos en `D:\IA_Model\TRAE\Proyectos\_respaldos_locales\<Pxxx>\` (excepción: `P014-SeguBot\docs\_backup\`).
- **Git Local:** Los 4 proyectos (`P001`, `P002`, `P014`, `P015`) operan en rama `main` sin secretos ni BD rastreados (`.env*`, `*.db`). Prohibido ejecutar `git push` remoto sin orden explícita de **[J]**.

---

# NORMAS OBLIGATORIAS DE DESARROLLO Y QA (AUD-WEB-2026-v10)

Todo cambio, nueva característica o refactorización que se realice en este repositorio DEBE cumplir estrictamente con los siguientes 4 pilares:

1. ACCESIBILIDAD (WCAG 2.2 AA / WCAG 2.1.1):
   - Todo elemento interactivo no nativo (filas, cards, divs con click) debe incluir `tabindex="0"`, `role="button"` y listener de teclado (Enter/Espacio).
   - Todos los inputs, selectores y filtros de fecha deben incluir `aria-label` descriptivo.
   - Navegación por teclado visualmente resaltada (`:focus-visible`).

2. PRIVACIDAD Y LEGALIDAD:
   - Rutas y modales de Política de Privacidad y Términos visibles sin autenticación.
   - Cobertura explícita de scopes de integración y tratamiento de datos.

3. INTEGRIDAD DE DATOS Y SEGURIDAD (OWASP):
   - Preservar comisiones/moneda original sin aplicar doble conversión en escrituras.
   - Sanitización estricta de entradas y cabeceras de seguridad activas (CSP, HSTS, X-Frame-Options).

4. AUTOMATIZACIÓN Y CI/CD:
   - Toda integración a la rama `main` debe pasar la suite de pruebas automatizadas en GitHub Actions (`.github/workflows/ci.yml`).

---

# 🔒 REGLAS DE JUEGO VIGENTES — P001 JW-SOLUTIONS-WEBSITE (2026-11-29)

1. **Principio de No Destrucción y Versionado:**
   - Prohibido eliminar o sustituir código, archivos o reglas existentes salvo instrucción explícita de **[J]** o deprecación justificada; versionar y extender incrementalmente sobre lo existente.
   - Generar respaldos `.bak` previos fuera del repo (`D:\IA_Model\TRAE\Proyectos\_respaldos_locales\P001-jw-solutions-website\`) y reportar conflictos o mejoras antes de actuar.

2. **Seguridad, Aislamiento y Accesibilidad:**
   - **Cero secretos o PII:** Nunca imprimir, copiar ni escribir contraseñas, tokens, claves API, cookies ni datos personales/correos; no tocar `.env` locales ni `/opt/jw-solutions/backend/.env`.
   - **DOM y Estilos Seguros:** Mantener `0` `.innerHTML` inseguro, `0` `style="..."` inline y CSP estricta sin `'unsafe-inline'`.
   - **Accesibilidad y Movimiento:** Cumplimiento estricto de WCAG 2.2 AA y `prefers-reduced-motion`.
   - **Aislamiento Comercial (`dist-public/`):** Garantizar `0` archivos `tier: "pay"` y `0` nodos `data-cf-commercial` en salidas públicas.

3. **Ecosistema y Protección del VPS:**
   - **Exclusión de `P014-SeguBot`:** Mantener `P014-SeguBot` estrictamente excluido de `Explore More jw-solutions` y sin enlaces ni promoción como plataforma activa.
   - **Protección del VPS (`107.172.159.114`):** Respetar límites operativos de `jw-api.service` (`MemoryHigh=512M` / `MemoryMax=768M`) sin sobrecargar el servidor ni alterar `/opt/jw-solutions/backend/.env`.
