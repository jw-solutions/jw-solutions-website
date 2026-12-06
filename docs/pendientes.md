# Pendientes — P001 jw-solutions-website

> Progreso: ✅ ⚠️ ⏳ 🧊 ❓ — Severidad técnica (solo en "Pendientes Técnicos"): 🔴 Crítica | 🟡 Media | 🟢 Baja — 🔶 NOVEDAD.

## Tareas

- [x] ✅ Generar `docs/MapaDelProyecto.md` v1.0 (Tríada Documental) — 2026-11-18
- [x] ✅ Refactor Modo Academia a Vista Única Secuencial (`paths → tree → editor → results`) — 2026-11-18
- [x] ✅ Corrección del evaluador remedial (criterios propios del drill + restauración del reto principal) — 2026-11-18
- [x] ✅ Slot de Diff View visible en Academia (`#cf-academy-diff-slot`) — 2026-11-18
- [x] ✅ Bloque 1: Botones de compartir social en `/tips/`, `/fix/` y modal del carrusel — 2026-11-22
- [x] ✅ Bloque 1: Bloqueo secuencial estricto en Árbol de Habilidades + fluidez y corrección de 4 bugs en Modo Academia — 2026-11-22
- [x] ✅ Bloque 2: Integración PayPal End-to-End (config, Orders v2, comisiones Decimal, capture, webhook firmado, modal PRO + 7 locales + tests) — 2026-11-22
- [x] ✅ Bloque 3: Loaders por Nicho (A/B/C), Defensas Anti-Scraping/Honeypots, Monetización Indirecta y Telemetría — 2026-11-22
- [x] ✅ Exportación PAYPAL_* al VPS (`paypal_checkout` live activo) + Correos de Bienvenida y Cumpleaños Opcional (migración 0007 + plantillas Dark Glass Gold) — 2026-11-23
- [x] ✅ Bloqueo secuencial real en Academia (incl. niveles Pro), guía tutorial colapsable + toggle asistencia + aviso inactividad en Editor, rediseño cards Planes PRO y pestaña PayPal siempre visible (local validado, pendiente de commit/push/deploy) — 2026-11-23
- [x] ✅ Bloque A: Cimientos Pedagógicos (esquema curricular v2 + validador), enriquecimiento Data & BI (7 locales), limpieza i18n y ampliación `evaluateStyleRules()` localizado — 2026-11-23
- [x] ✅ Bloque B: Experiencia Autodidacta en el Editor (panel tutorial en 4 pestañas sin spoilers, atajos de intención rápida y modo "Practicar con mi código" Antes vs. Después en 7 locales) — 2026-11-23
- [x] ✅ Bloque C: Ejecución WASM en Cliente (`sql.js`/`Pyodide` bajo demanda + SRI real + `_headers`/`index.html` CSP), conexión `fetchProLevel()` en `selectLevel()`, `seed_academy_pro.py` en 7 locales (210 niveles) y `MemoryHigh=512M`/`MemoryMax=768M` en `deploy/jw-api.service` — 2026-11-23
- [x] ✅ Fix `#cf-academy-diff` en Academia y móvil 375px (panel visible antes de `MergeView`, `measureDiff()`, fallback DOM seguro, manejo `isRemedialActive` y CSS móvil `min-height`) — 2026-11-23
- [x] ✅ Ventana flotante temporal móvil (`<=640px`) para `#cf-diff-panel` con backdrop Dark Glass Gold, `Escape` y cierre automático al elegir opción — 2026-11-23
- [x] ✅ Corrección de hallazgos críticos de Auditoría Doble Mirada (API `getJson`/sync/Pro `cf:lang`, Sandbox CSP + timeouts WASM, preservación buffer Formateador, móvil 375px + foco diff + ARIA árbol y pedagogía v2 en 12 niveles restantes × 7 locales) — 2026-11-23
- [x] ✅ Auditoría Pre-Lanzamiento, Commit/Push a `origin/main` y Despliegue en VPS (`107.172.159.114`, `seed_academy_pro.py` 7 locales y verificación HTTP live) — 2026-11-23
- [x] ✅ Cierre de Alertas de Auditoría Corporativa 10/10 (`.github/workflows/ci.yml`, coherencia comercial/legal en 7 locales + rutas `/privacidad` y `/terminos`, saneamiento `formatter-subscribers.json`, `validate-formatter-tips.js`, `docs/README_DEPLOY.md` y Tríada/RAG) — 2026-11-23
- [x] ✅ Limpieza y Reindexación RAG (`MemPalace`) Pre-Commit (`repository_tree.txt`, `README_DEPLOY.md`, Tríada Documental y `ci.yml` en UTF-8 limpio) — 2026-11-23
- [x] ✅ Commit selectivo, Push a `origin/main` y Verificación Controlada en VPS (`107.172.159.114`) y HTTPS en vivo — 2026-11-23
- [x] ✅ Rediseño Híbrido `jw-solutions.com` en local (Base Orion Innovation + Vitrina Editorial Android Authority en `styles.css`, `index.html` y `script.js`; respaldos `.bak`, fix WCAG `#5C4000`, CSP hash intacto, 0 `innerHTML`, 6 compuertas CI + smoke test HTTP 18/18 OK) — 2026-11-28
- [x] ✅ Commit selectivo, push a `origin/main` y verificación HTTPS en producción (`https://jw-solutions.com/`) autorizados por [J] — 2026-11-28
- [x] ✅ Optimización vertical `.aa-bento-subcard` (`width: 100%` `16:9` sin recorte lateral) + corrección de causa raíz en `content/publish.js` (re-render de `RELATED_ES/EN` en artículos previos para desbloquear cron semanal `weekly-blog-publisher.yml`) — 2026-11-28
- [x] ✅ Fase 1 · Alineación de referencias bilingües hacia `ratecents.jw-solutions.com`, `formatter.jw-solutions.com` y `codelab.jw-solutions.com` + bloque `Explore More jw-solutions` en footer (sin `P014-SeguBot`) + compuertas CI/pytest/`dist-public/` (0 `pay`, 0 `data-cf-commercial`) y push a `origin/main` — 2026-11-29
- [x] ✅ Fase 5 · Cierre integral en vivo: Custom Domains y DNS activos en Cloudflare para `ratecents.jw-solutions.com` (`P013`), `formatter.jw-solutions.com` (`P012`, `dist-public/` 0 `pay` / 0 `data-cf-commercial`) y `codelab.jw-solutions.com` (`P011`); `HTTP 200`, `Explore More jw-solutions` y verificación visual/red completada en los 4 sitios — 2026-11-29
- [x] ✅ Limpieza de ecosistema (`#portfolio`, `#herramientas`, `#modal-tool-code`, `#modal-tool-data`, `robots.txt` sin `sitemap-code-formatter.xml`), desacople `/#calculadora` (`FxQuickAccess`), actualización KPIs Hero/`#impacto` `ES/EN`, recorrido visual vivo `#inicio` → `#metodologia` (`PipelineScroll`, `overflow-x: clip`, `CLS = 0`, `prefers-reduced-motion`) y validación integral CI/pytest/`dist-public/` — 2026-11-29
- [x] ✅ Sincronización incremental de reglas locales (`CLAUDE.md`, `.cursorrules`, `GEMINI.md`, `AGENTS.md`) con respaldo `.bak` fuera del repo, validación de compuertas CI/pytest/`dist-public/` y commit/push a `origin/main` — 2026-11-29
- [x] ✅ JW Data Flow Experience v2 en `index.html`, `styles.css` y `script.js` (`#jw-pipeline-rail` `01`–`05` + Escenas `#inicio` → `#metodologia`, `SceneOrchestrator`, `<canvas>` pausa 60 FPS, typewriter `CLS = 0`, 0 `style=` / 0 `innerHTML`, compuertas CI, QA `1440px`/`375px` OK, aprobado visualmente por `[J]` y publicado en `origin/main`) — 2026-11-29
- [ ] ⏳ Fix Definitivo JW Data Flow Experience v2.1 en `styles.css` y `script.js` (anti-solapamiento `0 px` en 5 viewports, Hero radial + `Particles` con halos/7 pulsos/`fireBeamTo` bilingüe, circuitos `52px`, micro-secuencia Servicios, anti-glitch Metodología `CLS = 0`, QA Chromium `no-preference` + `reduce` 100 % PASS) — **listo para revisión visual local de `[J]` (pendiente de `git push` autorizado)** — 2026-11-30
- [x] ✅ Simulación Cinética v2 (instrucción ultra-explícita de `[J]`) en `#jw-pipeline-rail` + `#inicio` → `#metodologia`: hero sin hueco superior (`canvasTop: 0`), riel `0 px` solapamiento en 5 viewports (`16px` / `42px` / etiquetas `>=1520px`), circuitos `#FBB200` `52px × 3px`, hover `#servicios` `-6px`, anti-parpadeo `#metodologia` (`active`+`idle` `.method-desc` hidden + `CLS = 0.00 px`), cierre completo en `jw:langchange` y scroll rápido, QA Chromium `no-preference` + `reduce` 100 % PASS (**pendiente de `git push` tras aprobación visual local de `[J]`**) — 2026-11-30
- [x] ✅ Simulación Cinética v2 Optimizada — **Opción B (Scroll-Driven 1:1 + Monotonic High-Water Mark)**, retiro de `#jw-pipeline-rail`, renombre `+ jw-solutions` y compactación `#contacto` en `index.html`, `styles.css` y `script.js`: avanza 1:1 al bajar, mantiene revelado al subir (`CLS = 0`, reinicia solo al recargar `F5`), QA `node --check` + `publish.js --check` + `build_public.py` + Playwright `1440px`/`375px` `no-preference`/`reduce` 100 % PASS y desplegado en `origin/main` — 2026-12-01
- [x] ✅ Activación de enlace bilingüe (`es`/`en`) hacia `https://formatter.jw-solutions.com/` en `#herramientas`, actualización del isotipo `{CF}` en `.ecosystem-strip` vía `document.createElementNS` (`EcosystemFormatterIcon`) y TasaKambio en estado provisional sin `<a>` (`index.html`, `script.js`, `styles.css`) — pusheado (`5cbde76` en `origin/main`) y **verificado en vivo** en `https://jw-solutions.com/` (`HTTP 200`, `#herramientas` ES/EN visible, `{CF}` SVG en vivo, `0` pageerrors, TasaKambio provisional, `0` excluidos) — 2026-12-05
- [x] ✅ Fix menú móvil desplegable (`#nav` Dark Glass opaco debajo del header con `backdrop-filter` movido a `.header::before`, `z-index: 85`, 7 enlaces `50px` sin recorte, `body.nav-open` y cierre por enlace/`Escape`/resize) y encuadre vertical del Hero en móvil (`< 768px` sin vacío negro antes de `Ver servicios` / `JW Analytics Dashboard`) en `styles.css` y `script.js`. QA: `node --check`, `publish.js --check`, `build_public.py` (`519` archivos / `0` `pay` / `0` HTML `data-cf-commercial`), Playwright `375×812` y `1440×900` 100 % PASS (`0` errores consola/CSP), aprobado visualmente por `[J]` y publicado en `origin/main` — 2026-12-05

## Pendientes Técnicos

| Severidad | Estado | Ítem |
|---|---|---|
| 🟢 | ✅ | Botón de pista (💡) duplicado en la barra del editor (implementado en Bloque 1: `#cf-academy-editor-hint` sincronizado con la tarjeta de misión). |
| 🟢 | ❓ | Texto de `#cf-academy-validate` ("Validar nivel") vs. propuesta "▶ Ejecutar y Validar" (requiere 7 locales). |
| 🟡 | ❓ | Verificación visual manual en móvil real (375px) del stepper sticky y el mini-brief. |
| 🟡 | ✅ | 🔶 `backend/app` (FastAPI Python) definido y documentado en `docs/README_DEPLOY.md` y `docs/MapaDelProyecto.md` como único backend canónico en producción; `backend/code-formatter` (Node) queda solo como referencia histórica/legada. |
| 🟡 | ✅ | 🔶 `data/formatter-subscribers.json` saneado (`deprecated: true`, `subscribers: []`, política `NO_PII_IN_GIT`, historial verificado con 0 PII; suscripciones 100% en PostgreSQL `newsletter_subscribers`). |
| 🟢 | ✅ | 🔶 Creado `.github/workflows/ci.yml` exigido por `CLAUDE.md` y `.cursorrules`; creado `docs/README_DEPLOY.md`; enlaces legales y rutas `/privacidad/` y `/terminos/` activas. |
| 🟡 | ✅ | 🔶 `MemPalace` (`wing=proyectos`, `room=websites`): purgados los 3 cajones principales corruptos de `repository_tree.txt` (UTF-16LE de `D:\PROYECTOS\MetaAgenteLocal\repository_tree.txt`) y 4 cajones obsoletos de `README_DEPLOY.md` (`2026-05-18`), e indexada la documentación vigente de `P001` en 6 cajones UTF-8 limpios en `room="websites"`. |
