// Screenshot matrix used while designing: `npm run serve` in one shell, `npm run shots` in another.
// Writes .shots/*.png (gitignored). Needs a local Chromium and puppeteer-core.
import puppeteer from "puppeteer-core";
const base = process.env.SHOT_BASE || "http://localhost:8787";
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium-browser",
  args: ["--no-sandbox", "--disable-gpu", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"],
  headless: true,
});
const shots = [
  ["home-books", "/index.html", 1440, 900, { scroll: "#books", theme: "light" }],
  ["home-path", "/index.html", 1440, 900, { scroll: "#path", theme: "light" }],
  ["home-how", "/index.html", 1440, 900, { scroll: "#how", theme: "light" }],
  ["home-dark", "/index.html", 1440, 900, { theme: "dark" }],
  ["ch-dark", "/scope-closures/ch7.html", 1440, 1000, { theme: "dark", scrollY: 2200 }],
  ["ch-code", "/get-started/ch2.html", 1440, 1000, { scrollY: 1500 }],
  ["ch-callout", "/get-started/ch1.html", 1440, 1000, { scrollY: 3400 }],
  ["ch-figure", "/get-started/ch1.html", 1440, 1000, { scrollY: 7000 }],
  ["mobile-home", "/index.html", 412, 900, {}],
  ["mobile-ch", "/get-started/ch1.html", 412, 900, { scrollY: 700 }],
  ["book-toc", "/scope-closures/index.html", 1440, 1000, { scroll: "#contents" }],
  ["search", "/get-started/ch1.html", 1440, 900, { search: "closure" }],
  ["preface", "/preface.html", 1440, 1000, {}],
  ["about", "/about.html", 1440, 1000, {}],
  ["ch-outline", "/scope-closures/ch1.html", 1440, 1000, { scrollY: 4200 }],
  ["book-dark", "/types-grammar/index.html", 1440, 900, { theme: "dark" }],
  ["mobile-home2", "/index.html", 412, 900, {}],
];
for (const [name, url, w, h, opt] of shots) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.goto(base + url, { waitUntil: "networkidle2" });
  if (opt.theme) await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, opt.theme);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  if (opt.scroll) await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView(), opt.scroll);
  if (opt.scrollY) await page.evaluate((y) => scrollTo(0, y), opt.scrollY);
  if (opt.search) {
    await page.evaluate(() => document.querySelector("[data-open-search]").click());
    await page.type("[data-search-input]", opt.search, { delay: 20 });
    await new Promise((r) => setTimeout(r, 600));
  }
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: `.shots/${name}.png` });
  await page.close();
  console.log("shot", name);
}
await browser.close();
