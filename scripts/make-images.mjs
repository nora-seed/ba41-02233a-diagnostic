import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { Jimp, loadFont } from "jimp";
import { SANS_16_WHITE, SANS_32_WHITE, SANS_64_WHITE } from "jimp/fonts";

const root = process.cwd();
const images = resolve(root, "public/images");
const icons = resolve(root, "public/icons");
const sources = resolve(root, "assets/source");
const temp = resolve(root, ".inspect");

mkdirSync(images, { recursive: true });
mkdirSync(icons, { recursive: true });
mkdirSync(temp, { recursive: true });

function run(command, args) {
  execFileSync(command, args, { stdio: "inherit" });
}

function rect(image, x, y, width, height, color) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const block = new Jimp({ width: w, height: h, color });
  image.composite(block, Math.round(x), Math.round(y));
}

function circle(image, cx, cy, radius, color) {
  const d = Math.max(2, Math.round(radius * 2));
  const dot = new Jimp({ width: d, height: d, color });
  dot.circle();
  image.composite(dot, Math.round(cx - radius), Math.round(cy - radius));
}

function gradientIcon(size) {
  const image = new Jimp({ width: size, height: size, color: 0x0a1628ff });
  image.scan(0, 0, size, size, function (x, y, idx) {
    const t = (x + y) / (size * 2);
    this.bitmap.data[idx] = Math.round(7 + 18 * t);
    this.bitmap.data[idx + 1] = Math.round(17 + 34 * t);
    this.bitmap.data[idx + 2] = Math.round(32 + 54 * t);
    this.bitmap.data[idx + 3] = 255;
  });
  return image;
}

async function drawIcon(size, contentScale) {
  const image = gradientIcon(size);
  const s = (size / 512) * contentScale;
  const cx = size / 2;
  const cy = size / 2;

  // Soft glow behind the chip.
  circle(image, cx, cy, 210 * s, 0x1b4a6b33);

  const chipW = 300 * s;
  const chipH = 250 * s;
  const chipX = cx - chipW / 2;
  const chipY = cy - chipH / 2 - 10 * s;

  const gold = 0xd6b15aff;
  const pinW = 18 * s;
  const pinH = 34 * s;

  for (let index = 0; index < 4; index += 1) {
    const y = chipY + chipH * (0.16 + index * 0.22);
    rect(image, chipX - pinW * 0.72, y, pinW, pinH, gold);
    rect(image, chipX + chipW - pinW * 0.28, y, pinW, pinH, gold);
  }
  for (let index = 0; index < 3; index += 1) {
    const x = chipX + chipW * (0.2 + index * 0.3);
    rect(image, x, chipY - pinH * 0.72, pinW, pinH, gold);
    rect(image, x, chipY + chipH - pinH * 0.28, pinW, pinH, gold);
  }

  rect(image, chipX - 7 * s, chipY - 7 * s, chipW + 14 * s, chipH + 14 * s, 0x38bdf8ff);
  rect(image, chipX, chipY, chipW, chipH, 0x0e2740ff);
  rect(
    image,
    chipX + chipW * 0.14,
    chipY + chipH * 0.16,
    chipW * 0.72,
    chipH * 0.68,
    0x12395aff,
  );

  const font64 = await loadFont(SANS_64_WHITE);
  const font32 = await loadFont(SANS_32_WHITE);
  const font16 = await loadFont(SANS_16_WHITE);

  image.print({
    font: font64,
    x: chipX,
    y: chipY + chipH * 0.22,
    text: { text: "BA41", alignmentX: 2 },
    maxWidth: chipW,
  });
  image.print({
    font: font32,
    x: chipX,
    y: chipY + chipH * 0.52,
    text: { text: "KART", alignmentX: 2 },
    maxWidth: chipW,
  });
  image.print({
    font: font16,
    x: chipX,
    y: chipY + chipH * 0.72,
    text: { text: "DOKTORU", alignmentX: 2 },
    maxWidth: chipW,
  });

  // Small health cross in the lower-right corner of the chip.
  const crossX = chipX + chipW * 0.82;
  const crossY = chipY + chipH * 0.82;
  rect(image, crossX - 7 * s, crossY - 24 * s, 14 * s, 48 * s, 0x34d399ff);
  rect(image, crossX - 24 * s, crossY - 7 * s, 48 * s, 14 * s, 0x34d399ff);

  return image;
}

// Board photos: keep the originals, produce web-friendly copies.
const top = await Jimp.read(resolve(sources, "board-top.jpg"));
await top.write(resolve(temp, "board-top.png"));

run("dwebp", [
  resolve(sources, "board-bottom.webp"),
  "-o",
  resolve(temp, "board-bottom.png"),
]);
const bottom = await Jimp.read(resolve(temp, "board-bottom.png"));
await bottom.write(resolve(temp, "board-bottom.png"));

const vrm = bottom.clone().crop({ x: 230, y: 430, w: 480, h: 330 });
vrm.scale(2);
await vrm.write(resolve(temp, "board-vrm.png"));

run("cwebp", ["-quiet", "-q", "84", resolve(temp, "board-top.png"), "-o", resolve(images, "board-top.webp")]);
run("cwebp", ["-quiet", "-q", "82", resolve(temp, "board-bottom.png"), "-o", resolve(images, "board-bottom.webp")]);
run("cwebp", ["-quiet", "-q", "86", resolve(temp, "board-vrm.png"), "-o", resolve(images, "board-vrm.webp")]);

const icon512 = await drawIcon(512, 1);
await icon512.write(resolve(icons, "icon-512.png"));
await icon512.clone().resize({ w: 192, h: 192 }).write(resolve(icons, "icon-192.png"));

const maskable = await drawIcon(512, 0.78);
await maskable.write(resolve(icons, "maskable-512.png"));

console.log("Görseller ve ikonlar hazır.");
