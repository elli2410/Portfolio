# Portfolio — Elliah Rain Panopio

Personal portfolio site built with [Next.js](https://nextjs.org), React, TypeScript, and Tailwind CSS.

Live: https://portfolio-drab-beta-79.vercel.app

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Editing content

- Projects: `src/data/projects.ts`
- Skills icons: `src/components/Skills.tsx`
- Resume link: put your PDF at `public/resume.pdf`
- Link preview image: `src/app/opengraph-image.tsx`

## Deploy

Pushes to the main branch deploy automatically on [Vercel](https://vercel.com).

## Maintainability guide (the diorama)

The scene is drawn in code. Each environment element lives in its own file, and anything you are likely to tweak lives in a config file. You should rarely need to touch more than one file per change.

### Where things live

> Status: the main building is fully split into art / lighting / config. Street, bar, sky and characters are still the original art files and will get the same `*Config.ts` treatment when each is rebuilt on the finer pixel grid, so values there are not yet centralised.

| Element | Artwork (shapes) | Tunable values |
| --- | --- | --- |
| Main building | `src/lib/diorama/buildingArt.ts` | `src/lib/diorama/buildingConfig.ts` |
| Building lighting, bloom, grit, haze | `src/lib/diorama/buildingFx.ts` (maths only) | `buildingConfig.ts` |
| Street, vending machines, tree, pedestrians | `src/lib/diorama/streetArt.ts` | to be added when rebuilt (see note) |
| Underground bar, bartender, aquarium | `src/lib/diorama/roomArt.ts` | to be added when rebuilt (see note) |
| Sky, background | `src/lib/diorama/skyArt.ts` | to be added when rebuilt (see note) |
| Camera, world size, ground and room positions | `src/lib/diorama/layout.ts` | same file |
| Drawing toolkit and colour palette | `src/lib/diorama/px.ts` | shared: change with care |

Rules that keep changes isolated:

- Each art file exports draw functions and imports only `px.ts` (and, for the building, its own config/fx files). **Art files never import each other.** Only `layout.ts` and `Diorama.tsx` know where elements sit.
- Lighting and atmosphere are post-processing: they read the finished pixels and never draw architecture. Changing a light cannot move a wall.
- Every element draws only inside its own canvas. A change to the building cannot alter the street or the bar.
- Roughly one file per major element. Do not split further unless a file becomes hard to navigate.

### Before a significant visual change: back it up

Copy the file you are about to change into `src/lib/diorama/legacy/` with a version suffix, and fix its import to `../px`:

```bash
cp src/lib/diorama/buildingArt.ts src/lib/diorama/legacy/buildingArt.v11.ts
sed -i 's#from "./px"#from "../px"#' src/lib/diorama/legacy/buildingArt.v11.ts
```

`legacy/` already holds the original street, room and sky art and building passes v1 to v9. Run `npx tsc --noEmit` after to confirm nothing broke. These files are not imported by the site.

### Preview a single element

The building can be viewed alone at `/preview/building` while `npm run dev` runs (`?scale=1`, `?scale=3` for integer zoom). Use it to check a change before looking at the full page. This route is a development aid only.

### Safe recipes

**Building architecture and details** (`buildingArt.ts`)
Everything is placed in reference pixels (the 1372x1328 reference JPG), converted with `S`, `OX`, `OY` at the top of the file. Find the component by its comment banner (`/* === MAIN RIGHT BLOCK ===`, `LOWER-LEFT ANNEX`, and so on). Edit shapes inside that block only. Components draw back to front, so something drawn later covers something drawn earlier. Do not change `S`, `OX`, `OY` or the draw order unless you intend to move the whole building.

**Building lighting and neon** (`buildingConfig.ts`)
- Brighten or dim one light: change its `i` in `BUILDING_LIGHTS`. Move it with `x`, `y`; resize with `rx`, `ry`; recolour with `col`.
- Everything at once: `LIGHTING.intensityScale` and `LIGHTING.radiusScale`.
- Glow bleeding off windows and signs: `BLOOM` (`strength`, `radiusNear`, `radiusFar`, `desaturate`).
- Dirt and surface noise: `GRIT`.
- Distance haze on the background towers: `HAZE`.
- Neon tube colours themselves are part of the artwork (`neonPanel(...)` calls in `buildingArt.ts`).

**Trees and vegetation**
- Rooftop bonsai: block `// bonsai` in `buildingArt.ts`. Trunk and limbs use `limb(...)`; canopy is the `plates` list (x, y, width, height). The planter above it carries the trunk, so keep the trunk base inside the planter's soil.
- Annex garden: the `terr` list (terrace levels) and the planting loop in `LOWER-LEFT ANNEX`. The terrace walls and the planting are separate, so you can retune the foliage without moving the terraces.
- Foliage colours: the `LEAF_*` palettes just above the `bush()` function.
- Every plant is drawn by `bush(...)` with a seed: change the seed number to get a different (but stable) shape.

**Character appearance and animation**
Character sprites live with their scene (`streetArt.ts` for pedestrians, `roomArt.ts` for the bartender and bar patrons). Appearance is the pixel drawing; animation timing and walking speed will move into a named config for that scene when it is rebuilt; character size is `CHAR` in `layout.ts`. Keep one character per function so a change to one cannot affect another.

**Background cityscape**
`skyArt.ts` (sky, distant skyline, stars) and the two skyscrapers drawn first in `buildingArt.ts` (`skyscrapers(...)`, haze in `HAZE`). The skyscrapers are deliberately part of the building canvas because they frame it; do not move them without checking the building's silhouette.

**Camera and environment positioning**
`layout.ts` holds world size, `GROUND`, `ROOM_TOP`, `BACK_FLOOR`, the stair shaft and the prop boxes. Change positions there, not inside the art files. Art functions draw relative to their own canvas, so moving something in `layout.ts` does not require redrawing it. Keep the integer pixel scale: all elements share one pixel density.

### Checking a change did not leak

1. `npx tsc --noEmit` and `npm run lint`.
2. Open the page and scroll the whole descent: sky, street, shaft, bar.
3. For building-only changes, screenshot `/preview/building?scale=1` before and after; only the area you edited should differ.
