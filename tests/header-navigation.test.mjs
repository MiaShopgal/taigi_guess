import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1];

test("the header keeps its title and actions without external navigation", () => {
  assert.ok(header, "the page should have a header");
  assert.doesNotMatch(header, /class="back-link"|href="https:\/\/taiwanguessr\.com\//);
  assert.match(header, /<h1>台語高手攏知影<\/h1>/);
  assert.match(header, /class="header-actions"/);
  assert.match(header, /id="login-button"/);
  assert.match(header, /id="help-button"/);
});
