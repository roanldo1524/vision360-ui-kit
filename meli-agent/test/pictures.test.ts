import { test } from "node:test";
import assert from "node:assert/strict";
import { imageSize } from "../src/listings/pictures.ts";

test("imageSize lee PNG", () => {
  const b = new Uint8Array(32);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, 1200);
  dv.setUint32(20, 900);
  assert.deepEqual(imageSize(b), { width: 1200, height: 900 });
});

test("imageSize lee JPEG SOF0", () => {
  const b = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, 0x03, 0x20, 0, 0, 0]);
  assert.deepEqual(imageSize(b), { width: 800, height: 600 });
});
