import test from "node:test";
import assert from "node:assert/strict";
import { addRecentLink, parseRecentLinks } from "./history.js";

const link = (shortId) => ({
  shortId,
  shortUrl: `https://short.test/r/${shortId}`,
  originalUrl: `https://example.com/${shortId}`,
});

test("mantiene el enlace más reciente primero y elimina duplicados", () => {
  assert.deepEqual(
    addRecentLink([link("a"), link("b")], link("b")).map((item) => item.shortId),
    ["b", "a"],
  );
});

test("limita el historial a cinco enlaces", () => {
  const history = ["a", "b", "c", "d", "e"].map(link);
  assert.deepEqual(
    addRecentLink(history, link("f")).map((item) => item.shortId),
    ["f", "a", "b", "c", "d"],
  );
});

test("descarta datos locales inválidos", () => {
  assert.deepEqual(parseRecentLinks("not-json"), []);
  assert.deepEqual(parseRecentLinks(JSON.stringify([{ shortUrl: "missing-fields" }])), []);
});
