import test from "node:test";
import assert from "node:assert/strict";
import { generateQrDataUrl } from "./qr.js";

test("genera un código QR PNG como data URL", async () => {
  const dataUrl = await generateQrDataUrl("https://short-url-cl.onrender.com", 160);
  assert.match(dataUrl, /^data:image\/png;base64,/);
  assert.ok(dataUrl.length > 500);
});
