import { after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { buildSite } from "./helpers/build-site.mjs";

const site = buildSite();
after(site.cleanup);
const read = (path) => readFileSync(join(site.output, path), "utf8");
const open = (path) =>
  new JSDOM(read(path), { url: "https://william64.com/" }).window.document;
const files = (dir) =>
  readdirSync(join(site.output, dir), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath ?? e.path, e.name).slice(site.output.length + 1).replaceAll("\\", "/"));
const pebblePages = files("pebble");

test("homepage links to Pebble and keeps its existing features", () => {
  const d = open("index.html");
  const hrefs = [...d.querySelectorAll("#pebble a")].map((a) => a.getAttribute("href"));
  for (const h of ["/pebble/", "/pebble/repos/"]) assert.ok(hrefs.includes(h), h);
  assert.ok(d.getElementById("neon-lantern"), "Neon Lantern feature must survive");
  assert.equal(d.querySelectorAll("[data-project]").length, 2);
  assert.equal(d.querySelectorAll("#pebble [class*='pb-']").length, 0, "homepage link uses existing styles only");
});

test("the Pebble page reports measured results and labels goals as goals", () => {
  const d = open("pebble/index.html");
  assert.ok(d.querySelector('a[href="/pebble/repos/"]'));
  const t = d.body.textContent.replace(/\s+/g, " ");
  // Figures from the 2026-11-27 Pebble-vs-Git report; change only with a new report.
  for (const fact of ["0.363 s", "20.931 s", "57.7×", "0.183 s", "284.902 s", "25.0 MB", "1.3 MB", "91% fewer", "38% fewer"])
    assert.ok(t.includes(fact), fact);
  assert.match(t, /not a general verdict/);
  assert.match(t, /not shipped yet/);
  assert.match(t, /isn't implemented yet/);
});

test("new routes publish only static demo pages with no excluded material", () => {
  assert.ok(pebblePages.length >= 30);
  for (const p of pebblePages) {
    assert.match(p, /\.html$/, `${p}: only HTML pages under /pebble/`);
    const html = read(p);
    assert.doesNotMatch(html, /bitflipper|kernel|\.pbb|bundle\.zip|C:\\|thr_[a-z0-9]{6}|192\.168\./i, p);
    const d = new JSDOM(html).window.document;
    assert.equal(d.querySelectorAll("main script, main img, main form, main input, main textarea, main button").length, 0, `${p}: read-only, no media`);
  }
  for (const p of files(".")) assert.doesNotMatch(p, /bitflipper|\.pbb$|pebble.*\.zip$/i, p);
  for (const p of pebblePages.filter((p) => p.startsWith("pebble/repos/")))
    assert.match(read(p), /Demo · fictional sample · read-only/, p);
});

test("demo browser history, diffs and file views link together and escape text", () => {
  const home = open("pebble/repos/demo-garden-log/index.html");
  assert.match(home.body.textContent, /Demo data\./);
  const latest = home.querySelector(".pb-latest a").getAttribute("href");
  const commit = open(`${latest.slice(1)}index.html`);
  assert.equal(commit.querySelector("h1").textContent, "Retire the basil");
  assert.ok(commit.querySelector("tr.del"), "deleted lines are shown");
  assert.equal(open("pebble/repos/demo-garden-log/commits/index.html").querySelectorAll("tbody tr").length, 5);
  const readme = pebblePages.find((p) => p.endsWith("/README.md/index.html") && read(p).includes("WATER NOW"));
  const html = read(readme);
  assert.ok(html.includes("&lt;name&gt;") && !html.includes("<name>"), "file text is escaped");
});
