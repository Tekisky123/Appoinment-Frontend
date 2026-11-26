const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPng(width, height, isMaskable = false) {
  // RGBA buffer
  const buffer = Buffer.alloc(width * height * 4);
  const cx = width / 2;
  const cy = height / 2;
  const outerR = (width / 2) * (isMaskable ? 0.95 : 0.88);
  const innerR = outerR * 0.70;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= outerR) {
        if (dist > outerR - 6) {
          // Gold border
          buffer[idx] = 217;     // R
          buffer[idx + 1] = 119; // G
          buffer[idx + 2] = 6;   // B
          buffer[idx + 3] = 255; // A
        } else if (dist > innerR) {
          // Deep Navy Blue (ZP Official)
          buffer[idx] = 15;
          buffer[idx + 1] = 41;
          buffer[idx + 2] = 74;
          buffer[idx + 3] = 255;
        } else if (dist > innerR - 4) {
          // Gold inner border
          buffer[idx] = 251;
          buffer[idx + 1] = 191;
          buffer[idx + 2] = 36;
          buffer[idx + 3] = 255;
        } else {
          // Pure white center
          // Add a subtle emblem shape in center
          const cDist = Math.sqrt(dx * dx + (dy + 5) * (dy + 5));
          if (cDist < innerR * 0.45 && Math.abs(dx) < innerR * 0.35) {
            // Navy emblem center
            buffer[idx] = 15;
            buffer[idx + 1] = 41;
            buffer[idx + 2] = 74;
            buffer[idx + 3] = 255;
          } else {
            buffer[idx] = 255;
            buffer[idx + 1] = 255;
            buffer[idx + 2] = 255;
            buffer[idx + 3] = 255;
          }
        }
      } else {
        if (isMaskable) {
          // Background for maskable
          buffer[idx] = 15;
          buffer[idx + 1] = 41;
          buffer[idx + 2] = 74;
          buffer[idx + 3] = 255;
        } else {
          // Transparent
          buffer[idx] = 0;
          buffer[idx + 1] = 0;
          buffer[idx + 2] = 0;
          buffer[idx + 3] = 0;
        }
      }
    }
  }

  // Build raw scanlines with filter byte 0
  const scanlines = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    const scanlineOffset = y * (width * 4 + 1);
    scanlines[scanlineOffset] = 0; // Filter None
    buffer.copy(scanlines, scanlineOffset + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(scanlines);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  function makeChunk(type, data) {
    const len = data.length;
    const chunk = Buffer.alloc(12 + len);
    chunk.writeUInt32BE(len, 0);
    chunk.write(type, 4, 4, 'ascii');
    data.copy(chunk, 8);
    // calculate CRC32 of type + data
    const crc = crc32(chunk.slice(4, 8 + len));
    chunk.writeInt32BE(crc, 8 + len);
    return chunk;
  }

  // Simple CRC32 table
  function crc32(buf) {
    let c = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) {
      c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xFF];
    }
    return (c ^ (-1));
  }

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Generate CRC Table
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
  }
  crcTable[n] = c;
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), createPng(192, 192, false));
fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), createPng(512, 512, false));
fs.writeFileSync(path.join(iconsDir, 'icon-maskable-192.png'), createPng(192, 192, true));
fs.writeFileSync(path.join(iconsDir, 'icon-maskable-512.png'), createPng(512, 512, true));

console.log('Successfully generated PWA PNG icons!');
