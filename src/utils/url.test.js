import test from "node:test";
import assert from "node:assert/strict";
import { normalizeUrl, validateUrl } from "./url.js";

test("normaliza espacios alrededor de una URL", () => {
  assert.equal(normalizeUrl("  https://example.com  "), "https://example.com");
});

test("acepta URLs HTTP y HTTPS", () => {
  assert.equal(validateUrl("https://example.com/path"), "");
  assert.equal(validateUrl("http://localhost:3000"), "");
});

test("rechaza valores vacíos, inválidos y protocolos inseguros", () => {
  assert.match(validateUrl(""), /Ingresa/);
  assert.match(validateUrl("example.com"), /válida/);
  assert.match(validateUrl("ftp://example.com"), /http/);
});
