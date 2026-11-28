/*
 * Prerender: writes the menu, tabs, filters, signatures and brew list
 * directly into index.html, so content is visible without JavaScript
 * (link previews, in-app viewers, search engines).
 *
 * Run after editing assets/js/menu-data.js or config.js:
 *   node tools/prerender.js
 * Requires Playwright (npm i -D playwright).
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "index.html");
const SLOTS = {
  tabs: "[data-group-tabs]",
  diet: "[data-diet-chips]",
  allergen: "[data-allergen-chips]",
  catnav: "[data-catnav-inner]",
  menu: "[data-menu-body]",
  sig: "[data-sig-rail]",
  brew: "[data-brew-list]",
};

(async () => {
  let html = fs.readFileSync(FILE, "utf8");
  // Clear previous output so the page renders from data only.
  for (const name of Object.keys(SLOTS)) {
    html = html.replace(new RegExp(`<!--pre:${name}-->[\\s\\S]*?<!--/pre:${name}-->`), `<!--pre:${name}--><!--/pre:${name}-->`);
  }
  fs.writeFileSync(FILE, html);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("file://" + FILE);
  await page.waitForFunction(() => window.__nestReady === true);
  const out = await page.evaluate((slots) => {
    const r = {};
    for (const [name, sel] of Object.entries(slots)) {
      const el = document.querySelector(sel).cloneNode(true);
      el.querySelectorAll("img").forEach((img) => { img.classList.remove("is-loading"); if (!img.classList.length) img.removeAttribute("class"); img.removeAttribute("onload"); });
      el.querySelectorAll(".is-active").forEach((n) => n.classList.remove("is-active"));
      r[name] = el.innerHTML.trim();
    }
    return r;
  }, SLOTS);
  await browser.close();

  for (const [name, inner] of Object.entries(out)) {
    html = html.replace(`<!--pre:${name}--><!--/pre:${name}-->`, () => `<!--pre:${name}-->${inner}<!--/pre:${name}-->`);
  }
  fs.writeFileSync(FILE, html);
  console.log("Prerendered:", Object.entries(out).map(([k, v]) => `${k} ${(v.length / 1024).toFixed(1)}KB`).join(", "));
})();
