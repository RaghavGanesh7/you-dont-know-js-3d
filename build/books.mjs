// Book catalog: order, metadata, accent colors, and which files make up each book.
export const SITE = {
  title: "You Don't Know JS Yet",
  tagline: "The deep-dive JavaScript series, rebuilt as a place to actually read it.",
  author: "Kyle Simpson",
  upstream: "https://github.com/getify/You-Dont-Know-JS",
  repo: "https://github.com/RaghavGanesh7/you-dont-know-js-3d",
};

export const BOOKS = [
  {
    slug: "get-started",
    num: 1,
    title: "Get Started",
    subtitle: "The map before the territory",
    blurb:
      "What JS actually is, a fast survey of the whole language, and the three pillars the rest of the series digs into.",
    accent: "#FFE500",
    accentInk: "#111111",
    status: "complete",
    buy: { leanpub: "https://leanpub.com/ydkjsy-get-started", amazon: "https://www.amazon.com/dp/B084BNMN7T" },
    files: ["foreword", "ch1", "ch2", "ch3", "ch4", "apA", "apB"],
  },
  {
    slug: "scope-closures",
    num: 2,
    title: "Scope & Closures",
    subtitle: "Where variables live, and why",
    blurb:
      "Lexical scope, hoisting, the global scope, closure and the module pattern — the first pillar, in full depth.",
    accent: "#4D5BFF",
    accentInk: "#FFFFFF",
    status: "complete",
    buy: { leanpub: "https://leanpub.com/ydkjsy-scope-closures", amazon: "https://www.amazon.com/dp/B08634PZ3N" },
    files: ["foreword", "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "ch8", "apA", "apB"],
  },
  {
    slug: "objects-classes",
    num: 3,
    title: "Objects & Classes",
    subtitle: "Prototypes, `this`, delegation",
    blurb:
      "How objects really work, what `class` is built on top of, and how `this` gets decided — the second pillar.",
    accent: "#FF4FA3",
    accentInk: "#111111",
    status: "draft stable",
    buy: { leanpub: "https://leanpub.com/ydkjsy-unbooks", amazon: "https://www.amazon.com/dp/B0F7H1DN5S" },
    files: ["foreword", "ch1", "ch2", "ch3", "ch4", "ch5", "thanks"],
  },
  {
    slug: "types-grammar",
    num: 4,
    title: "Types & Grammar",
    subtitle: "Values, coercion, and the rules",
    blurb:
      "Primitives, object values and the coercion system everyone loves to hate — the third pillar of the language.",
    accent: "#00D4A0",
    accentInk: "#111111",
    status: "rough draft",
    buy: { leanpub: "https://leanpub.com/ydkjsy-unbooks", amazon: "https://www.amazon.com/dp/B0F7H1DN5S" },
    files: ["foreword", "ch1", "ch2", "ch3", "ch4", "thanks"],
  },
];

// Canceled 2nd-edition titles — listed for honesty, not built as readable books.
export const CANCELED = [
  { title: "Sync & Async", note: "canceled — read the 1st edition instead" },
  { title: "ES.Next & Beyond", note: "canceled — the language moves too fast for a book" },
];
