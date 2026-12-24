# Daniel C. Patiño: sitio personal y CV

[![Deploy to GitHub Pages](https://github.com/DaielChom/daielchom.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/DaielChom/daielchom.github.io/actions/workflows/deploy.yml)

Sitio personal bilingüe (español / inglés) con el CV en dos perfiles y sus PDFs para ATS, generados desde los mismos datos.

**En vivo:** https://daielchom.github.io

## Qué hace

- **Dos perfiles de CV:** ML Engineer (por defecto) y Data Engineer. Cuentan la misma historia con distinto énfasis: cambian el titular, la frase de portada, el resumen, los logros de cada trabajo, las capacidades, las habilidades, las certificaciones y el PDF que se descarga. Los hechos y los cargos son los mismos en todos.
- **Cuatro páginas estáticas** (2 perfiles × 2 idiomas), cada una con su propia URL, título y metadatos para buscadores y redes.
- **Cuatro PDFs** (2 perfiles × 2 idiomas), generados con `@react-pdf/renderer` en Helvetica y con texto seleccionable. Cada PDF enlaza a su página.
- **Una sola fuente de datos:** `public/data/` alimenta la web (se importa al compilar) y el script de PDFs.

## Páginas

| Perfil | Español | Inglés | PDF |
|---|---|---|---|
| ML Engineer (por defecto) | `/` | `/en/` | `CV_Daniel_Carvajal_MLEngineer_{ES,EN}.pdf` |
| Data Engineer | `/data-engineer/` | `/en/data-engineer/` | `CV_Daniel_Carvajal_DataEngineer_{ES,EN}.pdf` |

Las rutas se definen en `src/lib/routes.ts`. Después de compilar, `scripts/build-routes.ts` copia el `index.html` a cada carpeta y le pone su título, descripción, URL canónica y enlaces `hreflang`. El botón de idioma lleva a la página equivalente del otro idioma y, al final del pie, un enlace discreto lleva al otro perfil. Los enlaces viejos con `?perfil=de&lang=en` se redirigen a la página nueva. El perfil Data Scientist se retiró: `/data-scientist/` cae en `404.html` y la app muestra el perfil ML.

## Dónde cambian los textos

| Qué | Archivo | Clave |
|---|---|---|
| Titular y frase de portada por perfil | `public/data/titles.json` | `titles`, `taglines` |
| Resumen corto (portada y PDF) por perfil | `public/data/resume.yaml` | `summary.short.{ml,de}` |
| Texto largo de "Sobre mí" (igual en todos) | `public/data/resume.yaml` | `summary.full` |
| Logros de cada trabajo por perfil | `public/data/resume.yaml` | `experience[].highlights.{ml,de}` |
| Cargo de cada trabajo (igual en todos) | `public/data/resume.yaml` | `experience[].title` |
| "Lo que hago", habilidades, certificaciones, proyectos | `public/data/resume.yaml` | `capabilities`, `skills`, `certifications`, `projects` (campo `profiles`) |
| Textos de la interfaz (menús, botones, intro, contacto) | `public/data/labels.yaml` | por sección |

La regla de los perfiles está escrita al inicio de `resume.yaml`: una sola historia, los mismos hechos y cargos; solo cambian el orden, el detalle y lo que se deja fuera.

## Stack

React 18, TypeScript, Vite, CSS propio (Tailwind solo aporta el reset), `@react-pdf/renderer` y GitHub Actions para el despliegue en Pages.

## Estructura

```
public/
  data/
    resume.yaml       # El CV: experiencia, educación, certificaciones, capacidades
    titles.json       # Título y frase de portada por perfil
    labels.yaml       # Textos de la interfaz
  images/             # Fotos de perfil recortadas (home, contacto y «En pocas palabras»)
  cv/                 # PDFs generados (no se versionan; el CI los genera)
  og-image.png        # Imagen para redes sociales
scripts/
  generate-pdf.ts     # Genera los 4 PDFs
  check-pdfs.ts       # Comprueba que estén los 6 y ninguno pase de 2 páginas
  build-routes.ts     # Escribe una página por perfil e idioma después del build
src/
  components/         # Una sección por archivo: Stage (foto fija), Hero, Intro, Experience,
                      # Capabilities, Projects, Shift, About, Contact, Footer
  context/            # Idioma
  lib/
    format.ts         # Fechas y textos, compartido con el script de PDFs
    profiles.ts       # Perfiles y nombres de PDF, compartido con el script de PDFs
    routes.ts         # Las 6 páginas y sus URLs, compartido con el build y los PDFs
    certifications.ts # Estándar de certificaciones, compartido con el script de PDFs
    photos.ts         # Fotos de ciudades y sus créditos
    hooks.ts          # Animación de entrada, media queries y foto activa del stage
    analytics.ts      # GoatCounter: visitas y descargas del CV (se activa poniendo el código)
  types/resume.ts     # Tipos y normalización por perfil
  index.css           # Todo el diseño: tokens, secciones, móvil, movimiento
```

## Uso

```bash
npm install
npm run dev        # http://localhost:5173
npm run pdf:all    # genera los 4 PDFs en public/cv/
npm run build      # build de producción en dist/
npm run lint
```

## Editar el CV

Todo está en `public/data/resume.yaml`. Los campos que varían por perfil tienen claves `ml` y `de`, cada una con `es` y `en`:

```yaml
experience:
  - company: "Empresa"
    location: "Bogotá, Colombia"   # la ciudad elige la foto en la web
    title:
      ml: { es: "Cargo", en: "Title" }
      # de
    startDate: "2023-04"            # AAAA-MM
    endDate: null                   # null = actual
    highlights:
      ml:
        es: ["Logro…"]
        en: ["Achievement…"]
    showInPdf: true                 # false = solo en la web
```

| Campo | Efecto |
|---|---|
| `showInPdf: false` | El trabajo o la habilidad no sale en los PDFs, solo en la web |
| `profiles: [ml, de]` | El ítem solo sale en esos perfiles (sin `profiles`, en todos) |
| `hidden: true` | Formación o certificación que queda como registro y no sale en ningún lado |
| `kind` | En certificaciones: `certification` (examen del fabricante), `program` (varios cursos calificados) o `course` |
| `pdf: [ml, de]` | En certificaciones: los PDFs donde sale, máximo 4 por perfil |

El estándar completo de certificaciones está al inicio de esa sección en `resume.yaml`. Cada PDF cabe en dos páginas; si una sección se recorta (más de 5 categorías de habilidades o más de 4 certificaciones), `npm run pdf:all` lo avisa en consola.

## Flujo de trabajo

1. Todo cambio se hace en una rama (`feat/…`, `fix/…`, `content/…`, `chore/…`), nunca directo en `main`.
2. Se abre un pull request a `main`. La plantilla (`.github/pull_request_template.md`) trae la lista de revisión: mismos hechos en todos los perfiles, nada interno de un empleador, nada personal nuevo.
3. El CI (`.github/workflows/ci.yml`, job `verificar`) corre lint, genera los 4 PDFs, comprueba que estén todos y que ninguno pase de 2 páginas, y compila la web con sus 4 páginas.
4. Se hace merge solo con el CI en verde y los comentarios resueltos. Al llegar a `main`, el despliegue publica el sitio.

La regla de `main` está en `.github/rulesets/main.json`: exige pull request y el CI en verde, y bloquea pushes directos, force push y borrar la rama. No tiene excepciones, ni siquiera para el dueño. Para aplicarla o actualizarla, con una sesión de `gh` en la cuenta dueña del repositorio:

```bash
gh api repos/DaielChom/daielchom.github.io/rulesets --method POST --input .github/rulesets/main.json
```

Para comprobarla en local antes de abrir el PR: `npm run lint && npm run pdf:all && npm run pdf:check && npm run build`.

## Despliegue

Cada push a `main` (es decir, cada pull request aprobado) instala dependencias, genera y comprueba los PDFs, compila y publica en GitHub Pages (`.github/workflows/deploy.yml`).

## Créditos de fotos

Las fotos de Bogotá, Medellín y Bucaramanga vienen de Flickr y Wikimedia Commons, con licencias CC BY 2.0, CC BY-SA 4.0 y dominio público. El pie de la página muestra autor y licencia de cada una.

## Analítica de visitas

El sitio usa [GoatCounter](https://www.goatcounter.com), que es gratis, no usa cookies y no guarda datos personales. Cuenta visitas por página (así se ve qué perfil e idioma se mira más), países, de dónde llegan y cada descarga de CV (como evento `descarga/<archivo>.pdf`).

Para activarlo, crea el sitio en goatcounter.com y pon su código en `GOATCOUNTER_CODE` dentro de `src/lib/analytics.ts`. Mientras esté vacío, no se carga nada. En localhost tampoco cuenta.
