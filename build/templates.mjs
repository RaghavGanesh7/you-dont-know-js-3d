import { SITE, CANCELED } from "./books.mjs";
import { escapeHtml } from "./render.mjs";

// Book blurbs are hand-written with markdown-ish backticks; honour just that one bit.
const rich = (s) => escapeHtml(s).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#FFE500"/><rect x="1.5" y="1.5" width="29" height="29" fill="none" stroke="#111" stroke-width="3"/><text x="16" y="23" font-family="Arial Black,Arial,sans-serif" font-size="16" font-weight="900" text-anchor="middle" fill="#111">JS</text></svg>`,
  );

export function shell({
  title,
  description = SITE.tagline,
  rel = "",
  bodyClass = "",
  accent = "",
  content,
  scripts = [],
  modules = [],
}) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="color-scheme" content="light dark">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${rel}assets/styles.css">
<script>try{var t=localStorage.getItem('ydkjs:theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;}catch(e){}</script>
</head>
<body class="${bodyClass}"${accent ? ` style="--accent:${accent}"` : ""} data-rel="${rel}">
<a class="skip-link" href="#main">Skip to content</a>
${topbar(rel)}
${content}
${footer(rel)}
${searchOverlay()}
${shortcutsSheet()}
<script src="${rel}assets/app.js" defer></script>
${scripts.map((s) => `<script src="${rel}assets/${s}" defer></script>`).join("\n")}
${modules.map((m) => `<script type="module" src="${rel}assets/${m}"></script>`).join("\n")}
</body>
</html>
`;
}

function topbar(rel) {
  return `<div class="readbar" aria-hidden="true"><span class="readbar__fill" data-progress-bar></span></div>
<header class="bar">
  <a class="bar__mark" href="${rel}index.html">
    <span class="bar__badge">JS</span>
    <span class="bar__wordmark">YOU DON'T KNOW JS <em>YET</em></span>
  </a>
  <nav class="bar__nav" aria-label="Site">
    <a href="${rel}index.html#books">Books</a>
    <a href="${rel}index.html#path">Path</a>
    <a href="${rel}preface.html">Preface</a>
    <a href="${rel}about.html">About</a>
  </nav>
  <div class="bar__tools">
    <button class="btn btn--sm" type="button" data-open-search>Search <kbd>⌘K</kbd></button>
    <button class="btn btn--icon" type="button" data-theme-toggle title="Toggle light / dark" aria-label="Toggle light or dark theme"><span data-theme-icon>◑</span></button>
  </div>
</header>`;
}

function footer(rel) {
  return `<footer class="foot">
  <div class="foot__grid">
    <div class="foot__block">
      <h3 class="label">The Text</h3>
      <p>Written by <strong>${SITE.author}</strong>. 2nd edition, licensed <a href="${rel}about.html">CC BY-NC-ND 4.0</a>. Every word here is his — only the reading experience is new.</p>
      <a class="foot__link" href="${SITE.upstream}" target="_blank" rel="noopener">Original repository ↗</a>
    </div>
    <div class="foot__block">
      <h3 class="label">This Edition</h3>
      <p>A static, 3D-flavoured brutalist reader: offline-friendly, no trackers, no paywall, keyboard-first.</p>
      <a class="foot__link" href="${SITE.repo}" target="_blank" rel="noopener">Source for this site ↗</a>
    </div>
    <div class="foot__block">
      <h3 class="label">Keys</h3>
      <ul class="keylist">
        <li><kbd>⌘K</kbd> search</li>
        <li><kbd>[</kbd> <kbd>]</kbd> prev / next</li>
        <li><kbd>c</kbd> contents</li>
        <li><kbd>t</kbd> theme</li>
        <li><kbd>?</kbd> all shortcuts</li>
      </ul>
    </div>
  </div>
  <div class="foot__base">
    <span>© ${SITE.author} — text</span>
    <span class="foot__dot">◆</span>
    <span>Read it free, forever</span>
    <span class="foot__dot">◆</span>
    <button class="foot__reset" type="button" data-reset-progress>Reset my progress</button>
  </div>
</footer>`;
}

function searchOverlay() {
  return `<div class="search" data-search hidden>
  <div class="search__scrim" data-search-close></div>
  <div class="search__panel" role="dialog" aria-modal="true" aria-label="Search the books">
    <div class="search__head">
      <span class="search__icon">⌕</span>
      <input class="search__input" type="search" placeholder="Search every chapter…" aria-label="Search" data-search-input autocomplete="off" spellcheck="false">
      <button class="btn btn--sm" type="button" data-search-close>ESC</button>
    </div>
    <div class="search__body" data-search-results>
      <p class="search__hint">Type at least two characters. Results are ranked by heading, then by body text.</p>
    </div>
  </div>
</div>`;
}

function shortcutsSheet() {
  return `<div class="sheet" data-sheet hidden>
  <div class="search__scrim" data-sheet-close></div>
  <div class="sheet__panel" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
    <h2 class="sheet__title">Keyboard</h2>
    <dl class="sheet__list">
      <dt><kbd>⌘K</kbd> / <kbd>/</kbd></dt><dd>Open search</dd>
      <dt><kbd>]</kbd></dt><dd>Next chapter</dd>
      <dt><kbd>[</kbd></dt><dd>Previous chapter</dd>
      <dt><kbd>c</kbd></dt><dd>Toggle chapter contents</dd>
      <dt><kbd>m</kbd></dt><dd>Mark chapter read / unread</dd>
      <dt><kbd>t</kbd></dt><dd>Light / dark</dd>
      <dt><kbd>g</kbd> then <kbd>h</kbd></dt><dd>Go home</dd>
      <dt><kbd>Esc</kbd></dt><dd>Close anything</dd>
    </dl>
    <button class="btn" type="button" data-sheet-close>Got it</button>
  </div>
</div>`;
}

export function cover(book, { size = "md" } = {}) {
  return `<div class="book3d book3d--${size}" style="--accent:${book.accent};--accent-ink:${book.accentInk}" aria-hidden="true">
  <div class="book3d__body">
    <div class="book3d__spine"><span>YDKJS · ${escapeHtml(book.title.toUpperCase())}</span></div>
    <div class="book3d__cover">
      <span class="book3d__eyebrow">You Don't Know<br>JS <em>Yet</em></span>
      <span class="book3d__title">${escapeHtml(book.title)}</span>
      <span class="book3d__num">BOOK<br><b>0${book.num}</b></span>
      <span class="book3d__edition">2nd Edition</span>
    </div>
    <div class="book3d__pages"></div>
  </div>
</div>`;
}

const PILLARS = [
  { n: "01", name: "Scope & Closures", body: "Where variables live, how lookups resolve, and why closure is not magic.", book: "scope-closures" },
  { n: "02", name: "Prototypes & Objects", body: "Objects linked to objects, what `class` sits on top of, and how `this` is decided.", book: "objects-classes" },
  { n: "03", name: "Types & Coercion", body: "Values, primitives, and the conversion rules behind JS's most-memed behaviour.", book: "types-grammar" },
];

export function landing({ books, stats }) {
  const bookCards = books
    .map(
      (b) => `<article class="bcard reveal" style="--accent:${b.accent};--accent-ink:${b.accentInk}" data-book="${b.slug}" data-tilt>
  <a class="bcard__hit" href="${b.slug}/index.html" aria-label="Open ${escapeHtml(b.title)}"></a>
  <div class="bcard__art">${cover(b)}</div>
  <div class="bcard__meta">
    <span class="label">Book 0${b.num} · ${escapeHtml(b.status)}</span>
    <h3 class="bcard__title">${escapeHtml(b.title)}</h3>
    <p class="bcard__sub">${rich(b.subtitle)}</p>
    <p class="bcard__blurb">${rich(b.blurb)}</p>
    <ul class="chiprow">
      <li class="chip">${b.chapters.filter((c) => c.kind === "chapter").length} chapters</li>
      <li class="chip">${b.minutes} min</li>
      <li class="chip">${b.words.toLocaleString("en-US")} words</li>
    </ul>
    <div class="bcard__progress" data-book-progress="${b.slug}" data-total="${b.chapters.length}">
      <div class="pbar"><span class="pbar__fill" style="width:0%"></span></div>
      <span class="pbar__text">0 / ${b.chapters.length} read</span>
    </div>
    <span class="bcard__go">Read this book <b>→</b></span>
  </div>
</article>`,
    )
    .join("\n");

  return `<main id="main">
<section class="hero">
  <canvas class="hero__canvas" data-hero-canvas aria-hidden="true"></canvas>
  <div class="hero__grid" aria-hidden="true"></div>
  <div class="hero__inner">
    <p class="hero__kicker"><span class="dot"></span> 2nd edition · ${stats.books} books · free forever</p>
    <h1 class="hero__title">
      <span class="hero__line">YOU</span>
      <span class="hero__line">DON'T KNOW</span>
      <span class="hero__line hero__line--fill">JS</span>
      <span class="hero__line hero__line--outline">YET</span>
    </h1>
    <p class="hero__lede">${escapeHtml(SITE.tagline)} ${stats.words.toLocaleString("en-US")} words of ${escapeHtml(SITE.author)}'s deep dive, re-cut into a reader with search, progress and a proper table of contents.</p>
    <div class="hero__cta">
      <a class="btn btn--lg btn--solid" href="get-started/ch1.html" data-resume-href>Start reading <b>→</b></a>
      <a class="btn btn--lg" href="#books">Browse the series</a>
    </div>
    <div class="hero__resume" data-resume hidden>
      <span class="label">Pick up where you left off</span>
      <a class="hero__resume-link" href="#" data-resume-link></a>
    </div>
  </div>
  <div class="hero__ticker" aria-hidden="true">
    <div class="hero__ticker-track">${Array(3).fill(`<span>SCOPE</span><span>◆</span><span>CLOSURES</span><span>◆</span><span>PROTOTYPES</span><span>◆</span><span>THIS</span><span>◆</span><span>COERCION</span><span>◆</span><span>TYPES</span><span>◆</span><span>MODULES</span><span>◆</span>`).join("")}</div>
  </div>
</section>

<section class="stats">
  ${[
    ["Books", stats.books],
    ["Chapters", stats.chapters],
    ["Words", stats.words.toLocaleString("en-US")],
    ["Reading hours", Math.round(stats.minutes / 60)],
  ]
    .map(
      ([k, v], i) => `<div class="stat reveal" style="--i:${i}"><b class="stat__v">${v}</b><span class="label">${k}</span></div>`,
    )
    .join("")}
</section>

<section class="section" id="books">
  <header class="section__head">
    <h2 class="section__title">The Series</h2>
    <p class="section__note">Four books, read in order. Each one goes down a level from the last.</p>
  </header>
  <div class="bgrid">${bookCards}</div>
  <aside class="canceled">
    <span class="label">Not written</span>
    <ul>${CANCELED.map((c) => `<li><b>${escapeHtml(c.title)}</b> — ${escapeHtml(c.note)}</li>`).join("")}</ul>
  </aside>
</section>

<section class="section section--ink" id="path">
  <header class="section__head">
    <h2 class="section__title">The Learning Path</h2>
    <p class="section__note">The order matters more than the speed. Here's the route through the material.</p>
  </header>
  <ol class="path">
    <li class="path__step reveal"><span class="path__n">00</span><div><h3>Read the Preface</h3><p>Ten minutes that explain why this series argues with the rest of the JS canon.</p><a class="tlink" href="preface.html">Preface →</a></div></li>
    ${books
      .map(
        (b, i) => `<li class="path__step reveal" style="--accent:${b.accent}"><span class="path__n">0${i + 1}</span><div><h3>${escapeHtml(b.title)}</h3><p>${rich(b.blurb)}</p><a class="tlink" href="${b.slug}/index.html">${escapeHtml(b.title)} →</a></div></li>`,
      )
      .join("")}
  </ol>
  <div class="pillars">
    <h3 class="pillars__title">Three pillars, one language</h3>
    <div class="pillars__row">
      ${PILLARS.map(
        (p) => `<a class="pillar" href="${p.book}/index.html" data-tilt><span class="pillar__n">${p.n}</span><h4>${escapeHtml(p.name)}</h4><p>${p.body.replace(/`([^`]+)`/g, "<code>$1</code>")}</p><span class="pillar__go">→</span></a>`,
      ).join("")}
    </div>
  </div>
</section>

<section class="section" id="how">
  <header class="section__head">
    <h2 class="section__title">Built To Be Read</h2>
    <p class="section__note">The features that make a ${stats.words.toLocaleString("en-US")}-word series survivable.</p>
  </header>
  <div class="fgrid">
    ${[
      ["⌕", "Search everything", "One index across every chapter. Headings rank first, so you land on the section, not the page."],
      ["◱", "Real table of contents", "Every chapter carries a live outline that tracks where you are as you scroll."],
      ["◉", "Progress that sticks", "Chapters mark themselves read at the end and resume where you stopped — stored locally, never uploaded."],
      ["⌘", "Keyboard-first", "Bracket keys turn pages, <kbd>c</kbd> opens contents, <kbd>m</kbd> marks read. Never touch the mouse."],
      ["❖", "Copy-ready code", "Every snippet is syntax-highlighted at build time with a one-click copy button."],
      ["◐", "Light and dark", "A paper mode for daylight and a high-contrast night mode, both honouring your system setting."],
    ]
      .map(
        ([icon, h, p]) => `<article class="feat reveal"><span class="feat__icon" aria-hidden="true">${icon}</span><h3>${h}</h3><p>${p}</p></article>`,
      )
      .join("")}
  </div>
</section>

<section class="cta">
  <div class="cta__inner">
    <h2>Start at the beginning.</h2>
    <p>Chapter 1 of <em>Get Started</em> asks the only question that matters: what <b>is</b> JavaScript?</p>
    <a class="btn btn--lg btn--solid" href="get-started/ch1.html">Open Chapter 1 <b>→</b></a>
  </div>
</section>
</main>`;
}

export function bookPage(book, { rel = "../", contentHtml }) {
  const first = book.chapters.find((c) => c.kind === "chapter") || book.chapters[0];
  const rows = book.chapters
    .map(
      (c, i) => `<li class="toc__row" data-chapter="${book.slug}/${c.file}">
  <a class="toc__link" href="${c.file}.html">
    <span class="toc__n">${c.kind === "chapter" ? String(c.n).padStart(2, "0") : c.short}</span>
    <span class="toc__body">
      <span class="toc__title">${escapeHtml(c.title)}</span>
      ${c.headings.length ? `<span class="toc__sections">${c.headings.filter((h) => h.depth === 2).slice(0, 6).map((h) => escapeHtml(h.text)).join(" · ")}</span>` : ""}
    </span>
    <span class="toc__min">${c.minutes}m</span>
    <span class="toc__tick" data-tick aria-hidden="true">✓</span>
  </a>
</li>`,
    )
    .join("\n");

  return `<main id="main" class="bookpage">
<section class="bhero" style="--accent:${book.accent};--accent-ink:${book.accentInk}">
  <div class="bhero__inner">
    <div class="bhero__text">
      <p class="label"><a href="${rel}index.html#books">Series</a> / Book 0${book.num} · ${escapeHtml(book.status)}</p>
      <h1 class="bhero__title">${escapeHtml(book.title)}</h1>
      <p class="bhero__sub">${rich(book.subtitle)}</p>
      <p class="bhero__blurb">${rich(book.blurb)}</p>
      <ul class="chiprow">
        <li class="chip">${book.chapters.filter((c) => c.kind === "chapter").length} chapters</li>
        <li class="chip">${book.minutes} min total</li>
        <li class="chip">${book.words.toLocaleString("en-US")} words</li>
      </ul>
      <div class="bhero__cta">
        <a class="btn btn--lg btn--solid" href="${first.file}.html">Start reading <b>→</b></a>
        <a class="btn btn--lg" href="#contents">Contents</a>
      </div>
      <div class="bhero__progress" data-book-progress="${book.slug}" data-total="${book.chapters.length}">
        <div class="pbar"><span class="pbar__fill" style="width:0%"></span></div>
        <span class="pbar__text">0 / ${book.chapters.length} read</span>
      </div>
    </div>
    <div class="bhero__art" data-tilt>${cover(book, { size: "lg" })}</div>
  </div>
</section>
<section class="section bookpage__about">
  <div class="prose prose--narrow">${contentHtml}</div>
</section>
<section class="section" id="contents">
  <header class="section__head">
    <h2 class="section__title">Contents</h2>
    <p class="section__note">Forewords and appendices included. Times assume ~220 words a minute.</p>
  </header>
  <ol class="toc">${rows}</ol>
</section>
</main>`;
}

export function chapterPage({ book, chapter, prev, next, contentHtml, rel = "../" }) {
  const outline = chapter.headings
    .filter((h) => h.depth <= 3)
    .map(
      (h) => `<li class="mini__item mini__item--d${h.depth}"><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`,
    )
    .join("");

  const sidebar = book.chapters
    .map(
      (c) => `<li data-chapter="${book.slug}/${c.file}"><a href="${c.file}.html" class="${c.file === chapter.file ? "is-current" : ""}">
  <span class="snav__n">${c.kind === "chapter" ? String(c.n).padStart(2, "0") : c.short}</span>
  <span class="snav__t">${escapeHtml(c.title)}</span>
  <span class="snav__tick" data-tick aria-hidden="true">✓</span>
</a></li>`,
    )
    .join("");

  const navBtn = (c, dir) =>
    c
      ? `<a class="pager__item pager__item--${dir}" href="${c.file}.html">
  <span class="label">${dir === "prev" ? "← Previous" : "Next →"}</span>
  <b>${escapeHtml(c.title)}</b>
</a>`
      : `<span class="pager__item pager__item--${dir} is-empty">
  <span class="label">${dir === "prev" ? "← Previous" : "Next →"}</span>
  <b>${dir === "prev" ? "Book start" : "End of this book"}</b>
</span>`;

  return `<main id="main" class="reader" style="--accent:${book.accent};--accent-ink:${book.accentInk}"
  data-chapter-id="${book.slug}/${chapter.file}" data-book="${book.slug}"
  data-prev="${prev ? prev.file + ".html" : ""}" data-next="${next ? next.file + ".html" : ""}">
  <aside class="snav" data-snav>
    <div class="snav__head">
      <a class="snav__book" href="index.html" style="--accent:${book.accent}">
        <span class="label">Book 0${book.num}</span>
        <b>${escapeHtml(book.title)}</b>
      </a>
      <button class="btn btn--icon snav__close" type="button" data-snav-close aria-label="Close contents">✕</button>
    </div>
    <ol class="snav__list">${sidebar}</ol>
    <div class="snav__foot"><a href="${rel}index.html#books">All books →</a></div>
  </aside>

  <article class="page">
    <header class="page__head">
      <p class="page__crumbs"><a href="${rel}index.html">Home</a> <span>/</span> <a href="index.html">${escapeHtml(book.title)}</a></p>
      <h1 class="page__title">${escapeHtml(chapter.title)}</h1>
      <div class="page__meta">
        <span class="chip">${chapter.minutes} min read</span>
        <span class="chip">${chapter.words.toLocaleString("en-US")} words</span>
        <button class="chip chip--btn" type="button" data-mark-read>Mark as read</button>
      </div>
    </header>
    <div class="prose" data-prose>${contentHtml}</div>
    <nav class="pager" aria-label="Chapter navigation">
      ${navBtn(prev, "prev")}
      ${navBtn(next, "next")}
    </nav>
    <div class="page__done" data-done-card hidden>
      <span class="label">Chapter complete</span>
      <p>Nice. That's <b>${chapter.minutes} minutes</b> of ${escapeHtml(book.title)} behind you.</p>
      ${next ? `<a class="btn btn--solid" href="${next.file}.html">Continue to ${escapeHtml(next.title)} →</a>` : `<a class="btn btn--solid" href="${rel}index.html#books">Pick the next book →</a>`}
    </div>
  </article>

  <aside class="mini">
    <div class="mini__sticky">
      <h2 class="label">On this page</h2>
      <ol class="mini__list" data-outline>${outline || '<li class="mini__item"><a href="#main">Top</a></li>'}</ol>
      <div class="mini__tools">
        <button class="btn btn--sm" type="button" data-snav-open>Contents <kbd>c</kbd></button>
        <button class="btn btn--sm" type="button" data-top>Top ↑</button>
      </div>
    </div>
  </aside>
  <button class="fab" type="button" data-snav-open aria-label="Open contents">☰ Contents</button>
</main>`;
}

export function plainPage({ title, kicker, contentHtml, lede = "" }) {
  return `<main id="main">
<section class="phero">
  <p class="label">${escapeHtml(kicker)}</p>
  <h1 class="phero__title">${escapeHtml(title)}</h1>
  ${lede ? `<p class="phero__lede">${lede}</p>` : ""}
</section>
<section class="section">
  <div class="prose prose--narrow">${contentHtml}</div>
</section>
</main>`;
}
