import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL(".next/server/app/index.html", root), "utf8");

test("all 16 portfolio chapters and the career dates are server rendered", () => {
  const chapters = [...html.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(chapters, ["home", "field", "devices", "central", "gate",
    "research", "queue", "dm", "voice", "content", "ci", "flit", "ai",
    "map", "channel", "contact"]);
  assert.match(html, /<time datetime="\d{4}-\d{2}">/);
  assert.doesNotMatch(html, /<!-- TENURE -->|file:\/\/\/C:/i);
});

test("images, motion fallbacks and gallery previews ship with the site", async () => {
  const files = new Set([...html.matchAll(/(?:src|srcset|href)="(\/(?:unfold\/|portfolio\/|resume\.pdf)[^"]*)"/g)].map(m => m[1]));
  for (let i = 0; i < 16; i++) files.add("/unfold/thumb" + i + ".webp");
  for (const w of [390, 1440]) {
    for (let i = 0; i < 3; i++) files.add("/unfold/f" + w + "-" + i + ".webp");
  }
  assert.ok(files.size > 35);
  for (const file of files) assert.ok((await readFile(new URL("public" + file, root))).length, file);
});
