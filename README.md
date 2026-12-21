# Daniel C. Patiño: sitio personal y CV

[![Deploy to GitHub Pages](https://github.com/DaielChom/daielchom.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/DaielChom/daielchom.github.io/actions/workflows/deploy.yml)

Sitio personal bilingüe (español / inglés) con el CV en cuatro perfiles y sus PDFs para ATS, generados desde los mismos datos.

**En vivo:** https://daielchom.github.io

## Qué hace

- **Cuatro perfiles de CV:** ML Engineer (por defecto), Data Engineer, Data Scientist y Formación. El selector de la portada cambia el titular, los logros de cada trabajo, las capacidades y el PDF que se descarga. Cada perfil tiene su URL, por ejemplo `?perfil=de` o `?perfil=ds&lang=en`.
- **Ocho PDFs** (4 perfiles × 2 idiomas), generados con `@react-pdf/renderer` en Helvetica y con texto seleccionable.
- **Una sola fuente de datos:** `public/data/*.yaml` alimenta la web (se importa al compilar) y el script de PDFs.

## Stack

React 18, TypeScript, Vite, CSS propio (Tailwind solo aporta el reset), `@react-pdf/renderer` y GitHub Actions para el despliegue en Pages.

## Estructura

```
public/
  data/
    resume.yaml       # El CV: experiencia, educación, certificaciones, capacidades
    titles.json       # Título y frase de portada por perfil
    labels.yaml       # Textos de la interfaz
  images/             # Foto de perfil y fotos de ciudades (créditos en src/lib/photos.ts)
  cv/                 # PDFs generados (no se versionan; el CI los genera)
  og-image.png        # Imagen para redes sociales
scripts/
  generate-pdf.ts     # Genera los 8 PDFs
src/
  components/         # Una sección por archivo: Stage (foto fija), Hero, Intro, Experience,
                      # Capabilities, Projects, Shift, About, Contact, Footer
  context/            # Idioma
  lib/
    format.ts         # Fechas y textos, compartido con el script de PDFs
    profiles.ts       # Perfiles y nombres de PDF, compartido con el script de PDFs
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
npm run pdf:all    # genera los 8 PDFs en public/cv/
npm run build      # build de producción en dist/
npm run lint
```

## Editar el CV

Todo está en `public/data/resume.yaml`. Los campos que varían por perfil tienen claves `ml`, `de`, `ds` y `edu`, cada una con `es` y `en`:

```yaml
experience:
  - company: "Empresa"
    location: "Bogotá, Colombia"   # la ciudad elige la foto en la web
    title:
      ml: { es: "Cargo", en: "Title" }
      # de, ds, edu…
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
| `showInPdf: false` | El ítem no sale en los PDFs |
| `profiles: [ml, de]` | El ítem solo sale en esos perfiles |
| `isCertification: true` | Certificación con examen; solo estas salen en la sección de certificaciones del PDF |
| `capabilities` | Lista grande "Lo que hago" de la web |

El PDF cabe en dos páginas. Si una sección se recorta (más de 5 categorías de habilidades o más de 4 certificaciones), `npm run pdf:all` lo avisa en consola.

## Despliegue

Cada push a `main` instala dependencias, genera los PDFs, compila y publica en GitHub Pages (`.github/workflows/deploy.yml`).

## Créditos de fotos

Las fotos de Bogotá, Medellín y Bucaramanga vienen de Flickr y Wikimedia Commons, con licencias CC BY 2.0, CC BY-SA 4.0 y dominio público. El pie de la página muestra autor y licencia de cada una.

## Analítica de visitas

El sitio usa [GoatCounter](https://www.goatcounter.com), que es gratis, no usa cookies y no guarda datos personales. Cuenta visitas, países, de dónde llegan y cada descarga de CV (como evento `descarga/<archivo>.pdf`).

Para activarlo, crea el sitio en goatcounter.com y pon su código en `GOATCOUNTER_CODE` dentro de `src/lib/analytics.ts`. Mientras esté vacío, no se carga nada. En localhost tampoco cuenta.
