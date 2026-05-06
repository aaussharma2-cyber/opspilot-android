/**
 * Generates solid-blue placeholder PNG assets for local development.
 * Run once: node scripts/create-assets.js
 * Replace the generated files with your real brand icons before publishing.
 */
const fs = require('fs');
const path = require('path');

function solidPng(width, height, r, g, b) {
  // PNG header
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const t = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.concat([t, data]);
    let crc = 0xffffffff;
    for (const byte of crcBuf) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
    crc ^= 0xffffffff;
    const crcOut = Buffer.alloc(4);
    crcOut.writeUInt32BE(crc >>> 0);
    return Buffer.concat([len, t, data, crcOut]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type: RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // Raw scanlines (filter byte 0 + RGB per pixel)
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const off = y * (1 + width * 3);
    raw[off] = 0; // filter none
    for (let x = 0; x < width; x++) {
      raw[off + 1 + x * 3] = r;
      raw[off + 1 + x * 3 + 1] = g;
      raw[off + 1 + x * 3 + 2] = b;
    }
  }

  // zlib compress (deflate)
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(raw, { level: 1 });

  const iend = Buffer.alloc(0);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', iend)]);
}

const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// Brand blue: #0073ea = rgb(0, 115, 234)
const [r, g, b] = [0, 115, 234];

const files = [
  { name: 'icon.png',          w: 1024, h: 1024 },
  { name: 'adaptive-icon.png', w: 1024, h: 1024 },
  { name: 'splash.png',        w: 1284, h: 2778 },
  { name: 'favicon.png',       w: 32,   h: 32   },
];

for (const { name, w, h } of files) {
  const p = path.join(assetsDir, name);
  fs.writeFileSync(p, solidPng(w, h, r, g, b));
  console.log(`Created ${name} (${w}x${h})`);
}

console.log('\nDone. Replace these placeholder PNGs with your real brand icons before publishing.');
