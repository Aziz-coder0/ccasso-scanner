const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { PNG } = require("pngjs");
const { expo } = require("../app.json");

test("the adaptive launcher seal fits entirely inside Android's safe circle", () => {
  const icon = PNG.sync.read(readFileSync(resolve(__dirname, "..", expo.android.adaptiveIcon.foregroundImage)));
  assert.equal(icon.width, 1024);
  assert.equal(icon.height, 1024);
  const center = icon.width / 2;
  const safeRadius = icon.width * 33 / 108;
  let visiblePixels = 0;
  for (let y = 0; y < icon.height; y++) {
    for (let x = 0; x < icon.width; x++) {
      if (!icon.data[(y * icon.width + x) * 4 + 3]) continue;
      assert.ok(Math.hypot(x + 0.5 - center, y + 0.5 - center) <= safeRadius, `Clipped logo pixel at ${x}, ${y}`);
      visiblePixels++;
    }
  }
  assert.ok(visiblePixels > icon.width * icon.height * 0.2, "The seal should remain large enough to recognize.");
});

test("white artwork remains opaque inside the launcher seal", () => {
  const icon = PNG.sync.read(readFileSync(resolve(__dirname, "..", expo.android.adaptiveIcon.foregroundImage)));
  let opaqueWhite = 0;
  for (let i = 0; i < icon.data.length; i += 4) {
    const [red, green, blue, alpha] = icon.data.subarray(i, i + 4);
    if (alpha === 255 && Math.min(red, green, blue) > 245) opaqueWhite++;
  }
  assert.ok(opaqueWhite > 50000, "The white center and lettering must remain visible against a dark wallpaper.");
  assert.equal(icon.data[3], 0, "The outer canvas should stay transparent.");
});
