import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOOKS, SITE } from "./books.mjs";
import { renderMarkdown, slugify, escapeHtml } from "./render.mjs";
import { shell, landing, bookPage, chapterPage, plainPage } from "./templates.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BOOK_DIR = path.join(root, "book");
const SRC = path.join(root, "src");
const OUT = path.join(root, "docs");
const WPM = 220;

const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
};
const minutes = (words) => Math.max(1, Math.round(words / WPM));

function plainText(md) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function chapterMeta(file, title) {
  let m;
  if ((m = /^Chapter\s+(\d+):\s*(.+)$/.exec(title || ""))) {
    return { kind: "chapter", n: Number(m[1]), title: clean(m[2]), short: `C${m[1]}` };
  }
  if ((m = /^Appendix\s+([A-Z]):\s*(.+)$/.exec(title || ""))) {
    return { kind: "appendix", n: null, title: clean(m[2]), short: m[1] };
  }
  if (/^foreword$/i.test(file)) return { kind: "front", n: null, title: "Foreword", short: "FW" };
  if (/^thanks$/i.test(file)) return { kind: "extra", n: null, title: "Thank You", short: "TY" };
  return { kind: "extra", n: null, title: clean(title || file), short: "–" };
}

const clean = (s) => s.replace(/[*_`]/g, "").trim();

// ---------- pass 1: load + measure every chapter ----------
const books = BOOKS.map((book) => {
  const chapters = book.files.map((file) => {
    const md = read(path.join(BOOK_DIR, book.slug, `${file}.md`));
    const rendered = renderMarkdown(md, { linkBase: "" });
    const meta = chapterMeta(file, rendered.title);
    return {
      file,
      md,
      ...meta,
      rawTitle: rendered.title,
      html: rendered.html,
      headings: rendered.headings,
      words: rendered.words,
      minutes: minutes(rendered.words),
    };
  });
  const words = chapters.reduce((a, c) => a + c.words, 0);
  return { ...book, chapters, words, minutes: minutes(words) };
});

const stats = {
  books: books.length,
  chapters: books.reduce((a, b) => a + b.chapters.filter((c) => c.kind === "chapter").length, 0),
  words: books.reduce((a, b) => a + b.words, 0),
  minutes: books.reduce((a, b) => a + b.minutes, 0),
};

// ---------- output tree ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

// assets
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, "assets"))) {
  fs.copyFileSync(path.join(SRC, "assets", f), path.join(OUT, "assets", f));
}

// book images
for (const book of books) {
  const imgs = path.join(BOOK_DIR, book.slug, "images");
  if (fs.existsSync(imgs)) {
    fs.cpSync(imgs, path.join(OUT, book.slug, "images"), { recursive: true });
  }
}

// ---------- landing ----------
write(
  path.join(OUT, "index.html"),
  shell({
    title: `${SITE.title} — the 2nd edition, rebuilt for reading`,
    rel: "",
    bodyClass: "is-home",
    content: landing({ books, stats }),
    modules: ["hero.js"],
  }),
);

// ---------- books + chapters ----------
const index = [];

for (const book of books) {
  const aboutHtml = `<h2>What this book is</h2>
<p>${escapeHtml(book.blurb).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')}</p>
<p>It is book <b>0${book.num}</b> of four in the second edition, and its current state upstream is <b>${escapeHtml(book.status)}</b>. Everything below is ${escapeHtml(SITE.author)}'s text, unedited.</p>
<aside class="callout callout--tip" data-tag="SUPPORT THE AUTHOR"><p>These books are free to read and always will be. If they earn a place on your shelf, buy a copy: <a href="${book.buy.leanpub}" target="_blank" rel="noopener">Leanpub</a> or <a href="${book.buy.amazon}" target="_blank" rel="noopener">Amazon</a>.</p></aside>`;

  write(
    path.join(OUT, book.slug, "index.html"),
    shell({
      title: `${book.title} — ${SITE.title}`,
      description: book.blurb,
      rel: "../",
      accent: book.accent,
      bodyClass: "is-book",
      content: bookPage(book, { rel: "../", contentHtml: aboutHtml }),
    }),
  );

  book.chapters.forEach((chapter, i) => {
    const prev = book.chapters[i - 1] || null;
    const next = book.chapters[i + 1] || null;
    write(
      path.join(OUT, book.slug, `${chapter.file}.html`),
      shell({
        title: `${chapter.title} — ${book.title} — YDKJS Yet`,
        description: `${book.title}: ${chapter.title}. ${chapter.minutes} minute read.`,
        rel: "../",
        accent: book.accent,
        bodyClass: "is-reader",
        content: chapterPage({ book, chapter, prev, next, contentHtml: chapter.html, rel: "../" }),
      }),
    );

    // search index: one entry per H2 section, plus the chapter itself
    const url = `${book.slug}/${chapter.file}.html`;
    index.push({
      b: book.title,
      s: book.slug,
      c: chapter.title,
      u: url,
      h: "",
      t: plainText(chapter.md).slice(0, 260),
    });
    const parts = chapter.md.split(/^##\s+(.+)$/m);
    for (let k = 1; k < parts.length; k += 2) {
      const heading = clean(parts[k]);
      index.push({
        b: book.title,
        s: book.slug,
        c: chapter.title,
        u: `${url}#${slugify(parts[k])}`,
        h: heading,
        t: plainText(parts[k + 1] || "").slice(0, 260),
      });
    }
  });
}

write(path.join(OUT, "assets", "search-index.json"), JSON.stringify(index));

// ---------- preface ----------
{
  const md = read(path.join(BOOK_DIR, "preface.md"));
  const r = renderMarkdown(md, { linkBase: "" });
  write(
    path.join(OUT, "preface.html"),
    shell({
      title: `Preface — ${SITE.title}`,
      rel: "",
      bodyClass: "is-page",
      content: plainPage({
        kicker: "Start here · 10 min",
        title: "Preface",
        lede: "Why this series exists, who it is for, and how to read it without giving up.",
        contentHtml: r.html,
      }),
    }),
  );
}

// ---------- about ----------
{
  const aboutHtml = `<h2>What this is</h2>
<p><b>You Don't Know JS Yet</b> is a six-book (four written) series by <a href="https://github.com/getify" target="_blank" rel="noopener">${escapeHtml(SITE.author)}</a> that treats JavaScript as a language worth studying rather than merely surviving. This site is an independent reading edition of the second-edition text: the same words, rebuilt as a website you can actually finish.</p>
<h2>What was added</h2>
<ul>
<li><b>A reader, not a repo.</b> Chapters are pages with a live outline, reading times, prev/next paging and a progress bar.</li>
<li><b>Full-text search</b> across every chapter, ranked heading-first (<kbd>⌘K</kbd> or <kbd>/</kbd>).</li>
<li><b>Progress tracking</b> in your browser's local storage — nothing is sent anywhere, and <em>Reset my progress</em> in the footer clears it.</li>
<li><b>Build-time syntax highlighting</b> so the ${stats.chapters}-chapter series stays fast on a phone.</li>
<li><b>Brutalist design</b>: hard edges, real contrast, one accent per book, and 3D only where it helps you recognise where you are.</li>
</ul>
<h2>Credit and licence</h2>
<p>The text of the books is © ${escapeHtml(SITE.author)} and licensed <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>. It is reproduced here unmodified, with attribution, for free reading — exactly as the author intends. The original source lives at <a href="${SITE.upstream}" target="_blank" rel="noopener">getify/You-Dont-Know-JS</a>; buy the books on Leanpub or Amazon to support the work.</p>
<p>The site code — the build, styles and interactions — is MIT licensed and lives at <a href="${SITE.repo}" target="_blank" rel="noopener">this repository</a>.</p>
<h2>Keyboard</h2>
<p>Press <kbd>?</kbd> anywhere for the full list.</p>`;
  write(
    path.join(OUT, "about.html"),
    shell({
      title: `About this edition — ${SITE.title}`,
      rel: "",
      bodyClass: "is-page",
      content: plainPage({
        kicker: "About",
        title: "About this edition",
        lede: `${stats.words.toLocaleString("en-US")} words, ${stats.chapters} chapters, zero trackers.`,
        contentHtml: aboutHtml,
      }),
    }),
  );
}

// ---------- 404 ----------
write(
  path.join(OUT, "404.html"),
  shell({
    title: "Not found — YDKJS Yet",
    rel: "",
    bodyClass: "is-page",
    content: plainPage({
      kicker: "404",
      title: "You don't know this page",
      lede: "Neither do we. It isn't here.",
      contentHtml: `<p><a href="index.html">Back to the series →</a></p>`,
    }),
  }),
);

// ---------- sitemap ----------
const urls = ["index.html", "preface.html", "about.html"].concat(
  books.flatMap((b) => [`${b.slug}/index.html`, ...b.chapters.map((c) => `${b.slug}/${c.file}.html`)]),
);
write(
  path.join(OUT, "sitemap.txt"),
  urls.map((u) => `https://raghavganesh7.github.io/you-dont-know-js-3d/${u}`).join("\n"),
);

console.log(
  `built ${urls.length} pages · ${books.length} books · ${stats.chapters} chapters · ${stats.words.toLocaleString("en-US")} words · ${index.length} search entries`,
);
