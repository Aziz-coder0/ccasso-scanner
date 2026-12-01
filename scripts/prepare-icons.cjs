const Jimp = require("jimp-compact");
const path = require("node:path");

async function main() {
  const projectRoot = path.resolve(__dirname, "..");
  const source = await Jimp.read(path.join(projectRoot, "assets", "icon.png"));
  let left = source.bitmap.width;
  let top = source.bitmap.height;
  let right = -1;
  let bottom = -1;

  source.scan(0, 0, source.bitmap.width, source.bitmap.height, function (x, y, index) {
    const [red, green, blue, alpha] = this.bitmap.data.subarray(index, index + 4);
    if (alpha > 0 && Math.min(red, green, blue) < 240) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  });
  if (right < left || bottom < top) throw new Error("The source logo is empty.");

  const logo = source.crop(left, top, right - left + 1, bottom - top + 1);
  const { width, height, data } = logo.bitmap;
  const visited = new Uint8Array(width * height);
  const pending = [0, width - 1, width * (height - 1), width * height - 1];

  // Remove only white pixels connected to the outside. Keep white lettering
  // and the white center enclosed by the seal's colored border.
  while (pending.length) {
    const pixel = pending.pop();
    if (visited[pixel]) continue;
    visited[pixel] = 1;
    const index = pixel * 4;
    if (Math.min(data[index], data[index + 1], data[index + 2]) < 240) continue;
    data[index + 3] = 0;
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    if (x > 0) pending.push(pixel - 1);
    if (x + 1 < width) pending.push(pixel + 1);
    if (y > 0) pending.push(pixel - width);
    if (y + 1 < height) pending.push(pixel + width);
  }

  for (const [output, diameter, background] of [
    ["icon-square.png", 820, 0xffffffff],
    // 610 / 1024 fits inside Android's central 66 / 108 safe area.
    ["adaptive-icon-square.png", 610, 0x00000000],
  ]) {
    const mark = logo.clone().contain(diameter, diameter);
    const padding = (1024 - diameter) / 2;
    const canvas = new Jimp(1024, 1024, background);
    canvas.composite(mark, padding, padding);
    await canvas.writeAsync(path.join(projectRoot, "assets", output));
    console.log(`${output}: centered ${diameter}px seal on 1024px canvas`);
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
