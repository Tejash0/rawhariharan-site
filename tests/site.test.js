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
    assert.ok(!/\{\{|\{%/.test(html), `template code in ${file}`);
    assert.ok(!html.includes("\u2014"), `em dash in ${file}`);
  }
});

test("Hindi posts are marked as Hindi", () => {
  const post = built.find((p) => p.file.includes("bihar-se-brand"));
  assert.match(post.html, /<html lang="hi">/);
});
