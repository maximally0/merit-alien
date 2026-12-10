/**
 * Post-processes the Kombai canvas exports in the repo root into clean,
 * standalone static pages that render on GitHub Pages.
 *
 *   node scripts/build.mjs
 *
 * Idempotent: re-running it is safe, and it repairs files built by older
 * versions of this script (bare marker text node, missing shared script).
 *
 * It also injects the demo/hand-off notice into every footer, so the notice
 * survives a fresh export from the design canvas.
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
<style id="merit-alien-framing">
/* Static-export framing (added by scripts/build.mjs) */
html{scroll-behavior:smooth}
body{overflow-x:hidden}
/* The home hero draws its dividing rule with a placeholder div; render the rule
   as a pseudo-element on the paragraph instead so spacing is deterministic. */
.hero-rule{display:none !important}
.hero-rule ~ p{border-top:0 !important;padding-top:0 !important;margin-top:14px !important}
.hero-rule ~ p::before{content:'';display:block;width:590px;max-width:100%;height:1px;background:rgba(255,255,255,.42);margin:0 0 28px}
/* Demo / hand-off notice in the footer */
.foot-note{display:flex;gap:14px;align-items:flex-start;margin:26px 0 0;padding:14px 18px;border:1px solid rgba(255,255,255,.34);border-radius:6px;background:rgba(18,14,10,.34);max-width:1040px}
.foot-note-tag{flex:none;font-size:9px;line-height:1;letter-spacing:.12em;text-transform:uppercase;color:#1b1b1b;background:#f2f1ed;border-radius:3px;padding:5px 7px;margin-top:2px}
.foot-note p{margin:0;font-size:12.5px;line-height:19px;color:rgba(255,255,255,.94)}
.foot-note strong{font-weight:500;color:#fff}
@media (max-width:640px){.foot-note{flex-direction:column;gap:10px}}
</style>`;

// Sits immediately above the legal paragraph in every footer.
const NOTICE = `<div class="foot-note" role="note">
      <span class="foot-note-tag">Demo site</span>
      <p><strong>Merit Alien is a dummy website.</strong> This is a fictional brand built for a design exercise, not a real immigration service. Any information submitted through this site would be handled by a separate, independent immigration company, not by Merit Alien. Nothing here is legal advice.</p>
    </div>
    <div class="legal"`;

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
  <link rel="preload" href="public/fonts/nb-international-pro/NBInternationalProCG-Book.woff2" as="font" type="font/woff2" crossorigin>`;
}

/** The framing stylesheet is versioned in place so edits reach already-built pages. */
const FRAMING_RE = /<style id="merit-alien-framing">[\s\S]*?<\/style>/;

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

  // drop the unversioned block written by the first build
  const LEGACY_FRAMING = new RegExp('<style>\\s*\\/\\* Static-export framing[\\s\\S]*?<\\/style>');
  html = html.replace(LEGACY_FRAMING, '');

  // framing styles: replace the versioned block, or add it to a fresh export
  if (FRAMING_RE.test(html)) {
    html = html.replace(FRAMING_RE, FRAMING_CSS);
  } else {
    html = html.replace('</head>', `${FRAMING_CSS}\n</head>`);
  }

  // demo / hand-off notice, once per footer
  if (!html.includes('class="foot-note"')) {
    html = html.replace('<div class="legal"', NOTICE);
  }

  // shared behaviour, once
  if (!html.includes('public/site.js')) {
    html = html.replace('</body>', '  <script src="public/site.js" defer></script>\n</body>');
  }

  await writeFile(p.file, html, 'utf8');
  console.log(`build  ${p.file}`);
}

console.log(`\nDone. ${PAGES.length} page(s) processed.`);
