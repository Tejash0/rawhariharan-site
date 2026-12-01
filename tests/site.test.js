// Checks the built site in _site/ (run via `npm test`, which builds first).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const pages = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith(".html") && !f.startsWith("admin"))
    .map((f) => ({ file: f, html: readFileSync(join(dir, f), "utf8") }));

const built = pages("_site");

// Author-written markdown is not templated, so "{{" inside .prose is real text.
// Drop those blocks (with any nested divs) and check only the layout around them.
const withoutProse = (html) => {
  let out = "";
  let i = 0;
  for (let s; (s = html.indexOf('<div class="prose">', i)) !== -1; ) {
    out += html.slice(i, s);
    const tag = /<\/?div\b[^>]*>/g;
    tag.lastIndex = s;
    let depth = 0;
    i = html.length;
    for (let m; (m = tag.exec(html)); ) {
      depth += m[0][1] === "/" ? -1 : 1;
      if (depth === 0) {
        i = tag.lastIndex;
        break;
      }
    }
  }
  return out + html.slice(i);
};

test("every main page is built", () => {
  for (const path of [
    "index.html",
    "about/index.html",
    "blog/index.html",
    "ventures/index.html",
    "updates/index.html",
    "contact/index.html",
    "404.html",
  ]) {
    assert.ok(
      built.some((p) => p.file === path),
      `missing ${path}`,
    );
  }
});

test("no unrendered template code or em dashes leak into pages", () => {
  for (const { file, html } of built) {
    assert.ok(!/\{\{|\{%/.test(withoutProse(html)), `template code in ${file}`);
    assert.ok(!html.includes("\u2014"), `em dash in ${file}`);
  }
});

test("Hindi posts are marked as Hindi", () => {
  for (const f of readdirSync("src/posts").filter((f) => f.endsWith(".md"))) {
    const front = readFileSync(join("src/posts", f), "utf8").split(/^---$/m)[1] || "";
    if (!/^lang:\s*hi\s*$/m.test(front)) continue;
    const page = built.find((p) => p.file === join("blog", f.slice(0, -3), "index.html"));
    assert.ok(page, `no built page for ${f}`);
    assert.match(page.html, /<html lang="hi">/, f);
  }
});
