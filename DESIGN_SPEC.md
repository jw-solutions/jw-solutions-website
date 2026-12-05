# DESIGN_SPEC.md — Rediseño Híbrido `jw-solutions.com` (Orion Innovation + Android Authority)

- **Proyecto:** `P001-jw-solutions-website` (`https://jw-solutions.com/`)
- **Base Auditada:** Commit `b2bcb9a` (`main`)
- **Arquitectura Visual:** Estructura macro B2B inspirada en *Orion Innovation* + Vitrina Editorial de Artículos Semanales inspirada en *Android Authority* sobre sistema *Dark Gold + Light Alterno* de JW Solutions.

---

## 1. Contrato de Inmutabilidad (Elementos Bloqueados)

### A. Seguridad y CSP (`index.html`)
1. **Hash Inline `<script>` en `<head>` (`index.html` L39–64):** Prohibido alterar un solo carácter o espacio en blanco; `script-src` depende exactamente de `'sha256-z2fS2cLOR9t6d0Xez4SOVBdI1uewf3tkgIoxx1mUEXU='`.
2. **Política `style-src` sin `'unsafe-inline'`:** Prohibido agregar atributos `style="..."` en HTML o `setAttribute('style', ...)` en JavaScript. Todo estilo debe vivir en `styles.css`.
3. **Construcción DOM Segura (`script.js`):** Prohibido usar `innerHTML` con datos de `content/articles.json`. Utilizar exclusivamente `document.createElement`, `textContent` y `setAttribute` seguros.

### B. IDs, Atributos y Rutas Intocables
- **IDs estructurales y formularios:** `#header`, `#nav`, `#mobile-toggle`, `#lang-toggle`, `#current-flag`, `#current-lang`, `#main`, `#particles`, `#cookie-banner`, `#mobile-cta-bar`, `#back-to-top`, `#contact-form`, `#contact-message-status`, `#contact-name`, `#contact-email`, `#contact-company`, `#contact-service`, `#contact-message`, `#newsletter-form`, `#newsletter-email`, `#newsletter-message`, `#featured-articles` (`data-manifest="content/articles.json"`, `data-config="content/config.json"`), `#featured-articles-schema`, `#footer`.
- **Modales y Calculadora FX:** `#modal-privacy`, `#modal-terms`, `#modal-cookies`, `#modal-tool-fx`, `#modal-tool-code`, `#modal-tool-data`, `#fx-calc` (`data-api-url="https://ve.dolarapi.com/v1"`) y todos los IDs `#fx-*` (deep links `#calculadora` y `#fx-calc`).
- **Sistema i18n de portada:** Usar pares de nodos `[data-lang="es"]` y `[data-lang="en"]` (nunca `data-i18n`).
- **Subrutas aisladas:** `/tools/code-formatter/`, `/blog/`, `/tips/`, `/fix/`, `/privacidad/`, `/terminos/` y pipelines `.github/workflows/weekly-blog-publisher.yml` / `content/publish.js`.

---

## 2. Tokens Cromáticos y Reglas WCAG 2.2 AA (`styles.css`)

### Tokens Base (`:root`)
- `--jw-bg`: `#0B0E12` | `--jw-surface`: `#171B22` | `--jw-surface-hover`: `#202630`
- `--jw-gold`: `#FBB200` | `--jw-gold-dark`: `#8A6100`
- `--jw-text`: `#E8EDF3` | `--jw-muted`: `#B7C0CC` | `--jw-border`: `rgba(102, 86, 47, 0.4)`
- `.section--light`: `--jw-bg: #F4F1EA`, `--jw-surface: #FFFFFF`, `--jw-surface-hover: #FBF6E8`, `--jw-gold: #8A6100`, `--jw-text: #14181F`, `--jw-muted: #444E5B`, `--jw-border: rgba(138, 97, 0, 0.28)`

### Corrección Obligatoria de Contraste + Nuevos Tokens
1. **Fix Hover en `.section--light`:** Reemplazar `#FFD35A` por `#5C4000` (y `#6E4E00` en estados intermedios) en `.section--light .service-link:hover`, `.contact-link:hover`, `.tool-link:hover` y `.portfolio-link:hover` (`>= 7.5:1` WCAG AAA).
2. **Tokens de Escala Fluida y Hairlines:**
   - `--text-kpi: clamp(2rem, 4.2vw, 3.25rem);`
   - `--text-editorial-lead: clamp(1.35rem, 2.4vw, 1.9rem);`
   - `--hairline-dark: 1px solid rgba(251, 178, 0, 0.18);`
   - `--hairline-light: 1px solid rgba(138, 97, 0, 0.24);`
3. **Encapsulamiento CSS:** Usar exclusivamente prefijos `.orion-*` (banda KPIs y pilares numerados) y `.aa-*` (vitrina editorial, Bento, lista numerada y sticky newsletter) para no colisionar con `/privacidad/`, `/terminos/` ni `/blog/`.

---

## 3. Arquitectura de Secciones y Alternancia (`index.html`)

| Posición | ID / Bloque | Tema | Patrón Visual |
| :--- | :--- | :--- | :--- |
| Header | `#header` | Dark Glass Sticky | Agrupación ejecutiva Orion + `.header .lang-toggle` contextual |
| 01 | `#inicio` | `.section--dark` | Hero asimétrico: H1 + CTAs (izq.) / **JW Analytics Dashboard** (der.) |
| 02 | `#impacto` *(Nuevo)* | `.section--dark` | Banda KPIs Orion (4 cifras reales `clamp()` con divisores `1px`) |
| 03 | `#diferencial` | `.section--light` | Rejilla 3 columnas con numeración arquitectónica `01 / 02 / 03` |
| 04 | `#servicios` | `.section--dark` | Rejilla modular `3×2` para las 6 tarjetas de servicios |
| 05 | `#metodologia` | `.section--light` | Cuadrícula `2×2` con números gigantes `01–04` |
| 06 | `#herramientas` | `.section--dark` | 4 tarjetas de herramientas con disparo de modales intacto |
| 07 | `#portfolio` | `.section--light` | 3 apps Streamlit en vivo (ubicado debajo de Herramientas) |
| 08 | `#newsletter` + `#featured-articles` | `.section--dark` | **Vitrina Android Authority:** Cabecera barra dorada `4px` + píldoras filtro + Bento `60%/40%` (Top 3) + Lista `Top Insights (1–N)` (`65%`) + Sticky Newsletter (`35%`) |
| 09 | `#faq` | `.section--light` | 5 `<details>` sincronizados con JSON-LD `FAQPage` |
| 10 | `#contacto` + `#footer` | `.section--dark` | Contacto B2B + Footer 4 columnas con enlaces directos `privacidad/` y `terminos/` |

---

## 4. Contrato de Datos Editorial (`content/articles.json` → `script.js`)

- **Campos reales del manifiesto:** `slug`, `date` (`YYYY-MM-DD`), `tag` (string ES), `es.{title, excerpt}`, `en.{title, excerpt}`.
- **Resolución de Miniatura OG (`1200×630`):** `a.ogImage || 'assets/images/og/blog/' + encodeURIComponent(a.slug) + '-' + lang + '.png'` con `loading="lazy"`, `decoding="async"`, `width="1200"`, `height="630"` y `onerror` hacia `'assets/og-image.jpg'`.
- **Tiempo de lectura:** `a.readTime || 5` renderizado bilingüe (`5 min lectura` / `5 min read`).
- **Diccionario de Categorías (`a.tag`):**
  - `"Integración de Datos"` → EN: `"Data Integration"`
  - `"Automatización"` → EN: `"Automation"`
  - `"SEO Local"` → EN: `"Local SEO"`
  - `"Power BI"` → EN: `"Power BI"`
- **Resiliencia de volumen:** Bento superior renderiza hasta 3 artículos (`items.slice(0, 3)`); bloque `Top Insights` renderiza `items.slice(0, Math.min(items.length, 5))` con numeración `1..N`. Al activar un filtro de categoría (`aria-pressed="true"`), actualizar vista y región `aria-live="polite"`.
- **JSON-LD `ItemList` (`#featured-articles-schema`):** Mantener siempre el listado cronológico completo de `items` sin mutarlo por filtros visuales.