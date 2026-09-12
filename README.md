# You Don't Know JS Yet — reading edition

A brutalist, 3D-flavoured static reader for Kyle Simpson's **You Don't Know JS Yet**
(2nd edition). Same text, rebuilt as a website you can actually finish: full-text
search, a live chapter outline, reading progress that survives a refresh, and
build-time syntax highlighting.

**Live site:** https://raghavganesh7.github.io/you-dont-know-js-3d/

![4 books · 21 chapters · 114k words](https://img.shields.io/badge/books-4-111?style=flat-square) ![no trackers](https://img.shields.io/badge/trackers-0-111?style=flat-square)

## What it does

| | |
|---|---|
| **Search** | One index over every chapter, ranked heading-first. <kbd>⌘K</kbd> / <kbd>/</kbd> |
| **Outline** | Each chapter carries a live table of contents that tracks your scroll |
| **Progress** | Chapters auto-mark as read at the end; the home page resumes where you stopped (localStorage only — nothing leaves the browser) |
| **Keyboard** | <kbd>[</kbd> <kbd>]</kbd> paging, <kbd>c</kbd> contents, <kbd>m</kbd> mark read, <kbd>t</kbd> theme, <kbd>?</kbd> all shortcuts |
| **3D** | A Three.js "scope chain" in the hero, CSS-3D book objects for each title, pointer tilt — all disabled under `prefers-reduced-motion` |
| **Themes** | Paper light / high-contrast dark, following the system setting until you override it |
| **Static** | No framework, no runtime deps, no trackers. 38 HTML files and three assets |

## Build

```bash
npm install
npm run build      # markdown in book/ -> static site in docs/
npm run serve      # build, then serve docs/ locally
```

`npm run shots` (needs a local Chromium + `npm run serve` in another shell) renders the screenshot matrix used while designing.

## How it works

```
book/                 markdown from getify/You-Dont-Know-JS (2nd-ed), unmodified
build/books.mjs       catalog: order, blurbs, accent colour and file list per book
build/render.mjs      markdown -> HTML (Prism highlighting, callouts, heading ids, link rewriting)
build/templates.mjs   the page shells: landing, book, chapter, plain
build/build.mjs       measures every chapter, writes docs/ and the search index
src/assets/           styles.css, app.js (reader chrome), hero.js (Three.js scene)
docs/                 build output — what GitHub Pages serves
```

Two details worth knowing:

- Kyle writes asides as one-cell markdown tables (`| NOTE: |`). The build lifts those
  into real `<aside>` callouts, which is why notes, tips and warnings look like notes,
  tips and warnings instead of stray tables.
- Reading times come from the real word count of each file at 220 wpm, not from a guess.

## Credit

The books are written by **[Kyle Simpson](https://github.com/getify)** and licensed
[CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). The text here is
reproduced unmodified, with attribution, for free reading — the way the author publishes it.
Source of truth: **[getify/You-Dont-Know-JS](https://github.com/getify/You-Dont-Know-JS)**.

If the books earn a place on your shelf, buy them:
[Get Started](https://leanpub.com/ydkjsy-get-started) ·
[Scope & Closures](https://leanpub.com/ydkjsy-scope-closures) ·
[The Unbooks](https://leanpub.com/ydkjsy-unbooks).

Site code (build, styles, interactions) is MIT — see [LICENSE](LICENSE).
Sync & Async and ES.Next & Beyond were cancelled upstream and are not included.
