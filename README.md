# Merit Alien

> **Dummy website.** Merit Alien is a fictional brand built for a design exercise, not a real immigration service. Any information submitted through this site would be handled by a **separate, independent immigration company** — not by Merit Alien. Nothing here is legal advice.

A rebrand of [globalcitizens.ai](https://globalcitizens.ai) for **Merit Alien** — same information architecture, layout, typography and motion language, with a new mark, a new wordmark and art-directed replacement imagery.

Six pages, built as standalone HTML/CSS/JS with no build step or framework.

## Pages

| File | Source design | Sections |
|---|---|---|
| `index.html` | Home | Hero, statement, client logo wall, stats band, benefits, enterprise + testimonial rail, process band, quote, team rail, philosophy, of counsel, software carousel, client stories, CTA + partners, testimonial marquee, FAQ, footer |
| `enterprise.html` | `/enterprise` | Hero with testimonial and glass logo wall, 8 numbered sections (approach, employer support, visa pathways, support team, case visibility, complex cases, industries, FAQ), CTA band, marquee |
| `services.html` | `/services` | Breadcrumb head, 3 fact cells, filters, 21 visas in three groups with preparation time and legal fee |
| `team.html` | `/team` | Hero, legal staff, technical staff, of counsel, interns, San Francisco office gallery |
| `resources.html` | `/resources` | Hero, sticky-style sidebar of topics, 20 guides with generated cover art |
| `client-stories.html` | `/client-stories` | Hero, four client stories, CTA band, testimonial marquee |

## Repository layout

```
index.html … client-stories.html   the six exported pages
scripts/build.mjs                 post-processor for the design exports
public/
  site.js                         cross-page navigation wiring
  favicon.svg                     Merit Alien mark
  assets/                         generated paintings, portraits, plates
  fonts/                          NB International Pro CG + EB Garamond
.kombai/canvas/merit-alien.canvas editable design source (all six nodes)
```

## The brand

The mark is a dotted orbit with one dot leaving it — a dot grid in the same visual family as the original, reading as *merit* (a body of peers) plus *alien* (the outlier). It is drawn as plain SVG circles so it scales from a favicon to the footer wordmark.

Palette and type are carried over unchanged from the reference: `#fffcf8` page, `#f7f7f1` paper, `#f2f1ed` tiles, `#1c1b18` ink, `#d9d6d1` rules, 1248px column grid with hairline rules, 72/56/50/42/34px headline ramp with negative tracking, NB International Pro CG for text and EB Garamond for accents.

## Building

The exported pages are already processed — `scripts/build.mjs` only adds the document head, strips canvas metadata and wires the shared script. It is idempotent, so re-exporting a node from the canvas and re-running it is safe:

```bash
node scripts/build.mjs
```

Serve locally with any static server:

```bash
python -m http.server 4321
```

## Licences and content

Two things must be resolved before this is used commercially:

1. **Typeface.** `public/fonts/nb-international-pro/*` are the reference site's self-hosted files for a commercial typeface (NB International Pro by Neubau). Licence them, or substitute an open equivalent and update the `@font-face` blocks.
2. **Copy and names.** Page copy, team names, testimonials and bios are reproduced from globalcitizens.ai for the purposes of the rebrand exercise. They are not ours to publish as-is.

All imagery in `public/assets` is generated specifically for this project (impressionist hero paintings, studio portraits, painterly process plates), not taken from the source site.
