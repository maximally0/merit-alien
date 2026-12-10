/**
 * Post-processes the Kombai canvas exports in the repo root into clean,
 * standalone static pages that render on GitHub Pages.
 *
 *   node scripts/build.mjs
 *
 * Idempotent: re-running it is safe, and it repairs files built by older
 * versions of this script (bare marker text node, missing shared script).
 */
import { readFile, writeFile } from 'node:fs/promises';

const PAGES = [
  {
    file: 'index.html',
    title: 'Merit Alien | U.S. Immigration for Individuals & Employers',
    desc: 'Find the fastest and safest immigration pathway to live and work in the United States. Merit Alien blends decades of legal expertise with holistic design.',
    image: 'public/assets/hero-liberty.jpg',
  },
  {
    file: 'enterprise.html',
    title: 'Immigration for Employers | Merit Alien',
    desc: 'Immigration that works at the speed of your business. Dedicated program managers, direct counsel and case visibility for every hire.',
    image: 'public/assets/hero-washington.jpg',
  },
  {
    file: 'services.html',
    title: 'Fixed-Fee Immigration Services | Merit Alien',
    desc: 'Clear, fixed-fee immigration services for individuals and employers. Understand your options, timelines and costs at a glance.',
    image: 'public/assets/hero-liberty.jpg',
  },
  {
    file: 'team.html',
    title: 'Our Team | Merit Alien',
    desc: 'The people behind a more open world. Meet the legal minds, builders and problem-solvers making immigration more human.',
    image: 'public/assets/hero-sf-street.jpg',
  },
  {
    file: 'resources.html',
    title: 'U.S. Visa Guides | Merit Alien',
    desc: 'Twenty practical guides on visa eligibility, petitions, employer responsibilities and the steps ahead.',
    image: 'public/assets/hero-desk.jpg',
  },
  {
    file: 'client-stories.html',
    title: 'Client Stories | Merit Alien',
    desc: 'Real client stories. Lasting impact. Different backgrounds, shared ambition.',
    image: 'public/assets/hero-crowd.jpg',
  },
];

const HEAD_MARK = '<!-- merit-alien:head -->';

const FRAMING_CSS = `
<style>
/* Static-export framing (added by scripts/build.mjs) */
html{scroll-behavior:smooth}
body{overflow-x:hidden}
/* The home hero draws its dividing rule with a placeholder div; render the rule
   as a pseudo-element on the paragraph instead so spacing is deterministic. */
.hero-rule{display:none !important}
.hero-rule ~ p{border-top:0 !important;padding-top:0 !important;margin-top:14px !important}
.hero-rule ~ p::before{content:'';display:block;width:590px;max-width:100%;height:1px;background:rgba(255,255,255,.42);margin:0 0 28px}
</style>`;

function headBlock(p) {
  return `
  ${HEAD_MARK}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${p.title}</title>
  <meta name="description" content="${p.desc}">
  <meta property="og:title" content="${p.title}">
  <meta property="og:description" content="${p.desc}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${p.image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#fffcf8">
  <link rel="icon" href="public/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="public/fonts/nb-international-pro/NBInternationalProCG-Book.woff2" as="font" type="font/woff2" crossorigin>${FRAMING_CSS}`;
}

for (const p of PAGES) {
  let html = await readFile(p.file, 'utf8');

  // canvas-only metadata
  html = html.replace(/\sdata-kid="[^"]*"/g, '');
  html = html.replace('<meta name="kombai-design-canvas" content="true">', '');

  // repair the bare marker text node written by the first build (it renders as
  // stray text at the top of the body because <head> cannot hold text)
  html = html.replace(/^[ \t]*data-merit-alien-head[ \t]*\r?\n/gm, `  ${HEAD_MARK}\n`);

  // document metadata, once
  html = html.replace('<html><head>', '<html lang="en"><head>');
  if (!html.includes(HEAD_MARK)) {
    html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">${headBlock(p)}`);
  }

  // shared behaviour, once
  if (!html.includes('public/site.js')) {
    html = html.replace('</body>', '  <script src="public/site.js" defer></script>\n</body>');
  }

  await writeFile(p.file, html, 'utf8');
  console.log(`build  ${p.file}`);
}

console.log(`\nDone. ${PAGES.length} page(s) processed.`);
