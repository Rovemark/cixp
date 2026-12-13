# CIXP brand

The CIXP identity follows the Rovemark family: graphite, ivory and one accent blue, Manrope for text and IBM Plex Mono for labels.

## Symbol

Three identical arcs, turned 120 degrees apart, form one ring. Each arc is an independent peer. None of them sits in the center, and the ring only closes when all three are present.

| File | Use |
|---|---|
| [logo/cixp-logo.svg](logo/cixp-logo.svg) | Symbol and wordmark on light backgrounds |
| [logo/cixp-logo-white.svg](logo/cixp-logo-white.svg) | Symbol and wordmark on dark backgrounds |
| [logo/cixp-symbol.svg](logo/cixp-symbol.svg) | Symbol alone, graphite |
| [logo/cixp-symbol-white.svg](logo/cixp-symbol-white.svg) | Symbol alone, ivory |
| [logo/cixp-symbol-blue.svg](logo/cixp-symbol-blue.svg) | Symbol alone, blue |
| [logo/favicon.svg](logo/favicon.svg) | Browser tab icon |
| [logo/logo-sheet.png](logo/logo-sheet.png) | Lockups and the 16, 32 and 64 px reductions |
| [logo/concepts.png](logo/concepts.png) | The three studies the symbol was chosen from |

The wordmark is drawn as paths, so it needs no installed font.

## Colors

| Token | Value |
|---|---|
| Graphite | `#111318` |
| Ivory | `#f4f1ea` |
| Page | `#f6f3ec` |
| Blue | `#3455e8` |
| Band | `#101217` |
| Muted | `#5f6470` |

Blue marks action and emphasis only. The full set of tokens lives in [site/brand.css](../site/brand.css).

## Art

The images in `brand/art/` were generated with an image model from written prompts and contain no text or logos: the [mycelium ring](art/hero-ring.jpg) used behind the headline, the [ivory plate with three peers](art/mycelium-ivory.jpg), and the [roots under the forest floor](art/roots-dark.jpg).

## README images

Every image in the README is an HTML page in `brand/readme-src/` rendered by headless Chrome. To rebuild all six after changing a page:

```sh
bash brand/readme-src/render.sh   # needs Google Chrome and ImageMagick 7
```

## Whitepaper PDFs

Both PDFs in `docs/` are printed from the manifesto and the whitepaper, so an edit to either Markdown file should be followed by a rebuild. The layout is in [whitepaper.css](print-src/whitepaper.css).

```sh
node brand/print-src/build-pdf.mjs   # needs Node.js 22+ and Google Chrome; pass en or pt for one edition
```

Fonts are in `site/fonts/` under the SIL Open Font License ([Manrope](../site/fonts/Manrope-OFL.txt), [IBM Plex Mono](../site/fonts/IBMPlexMono-OFL.txt)).
