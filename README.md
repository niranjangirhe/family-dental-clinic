# The Family Dental Clinic website

A design demo, not the clinic's official site. Some details are assumed.

React + Vite + TypeScript, with Three.js for 3D and GSAP for scroll motion. Every page is prerendered to HTML, so search engines and AI crawlers can read it without running JavaScript.

| Command | What it does |
|---|---|
| `npm run dev` | Local site at http://localhost:5173 |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Builds and prerenders every page into `dist/` |
| `npm run preview` | Serves the build |
| `npm run models` | Regenerates the 3D models (`teeth.glb`, and `care.glb` for the treatment steps) from code. For one file: `npm run models -- care` |
| `npm run posters` | Re-renders still images of the 3D scenes (dev server on port 4321) |
| `node scripts/check-site.mjs <dir>` | Tests the build served on port 4322 |

## Design

Colours, type, spacing and radii are the variables at the top of `src/styles/global.css`. Headings use Fraunces and text uses Figtree. Icons are in `src/components/Icon.tsx`. `node scripts/shots.mjs <dir> [baseUrl] [path ...]` saves a screenshot of every screenful, desktop and phone, for checking a change.

## Change the clinic's details

Everything is in `src/config/clinic.ts`:

- `booking`: where every Book now button goes (`link`, `embed`, `whatsapp`, `phone` or the `demo` screen)
- `clinic`: facts from the Google listing
- `assumed`: made up for the demo. Confirm with the clinic
- `isDemo`: set to `false` at launch. While it is `true`, pages ask search engines not to index them
- `siteUrl`: the real domain, used for canonical links, schema and the sitemap

Reviews are in `src/data/reviews.ts`: short summaries by default, or paste a full review into `quote`.

Page text is in `src/data/topics.ts`. A dentist should review the medical wording before launch.

## Hosting

Every push to `main` builds the site and publishes it to GitHub Pages: https://niranjangirhe.github.io/family-dental-clinic/

For a custom domain, change `siteUrl` and remove `BASE_PATH` from `.github/workflows/pages.yml`. On any other host, serve `dist/` as static files with `404.html` for unknown paths, and do not block search or AI crawlers at the firewall.
