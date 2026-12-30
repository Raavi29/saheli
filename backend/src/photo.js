// Work photos are taken at home, and phones write the place, the time and the phone's name into the file.
// Only the parts needed to draw the picture are copied. The pixels are not touched.

const starts = (b, text, at = 0) => b.subarray(at, at + text.length).toString('latin1') === text;

/** Phones store "turn this sideways" next to the location, so that one number is read before the rest is dropped. */
function orientationOf(exif) {
  try {
    const little = starts(exif, 'II', 6);
    const u16 = (at) => (little ? exif.readUInt16LE(at) : exif.readUInt16BE(at));
    const list = 6 + (little ? exif.readUInt32LE(10) : exif.readUInt32BE(10));
    for (let i = 0; i < u16(list); i += 1) {
      const entry = list + 2 + i * 12;
      if (u16(entry) === 0x0112) return u16(entry + 8);
    }
  } catch { /* a broken block has nothing to keep */ }
  return 1;
}

/** An EXIF block that holds the orientation and nothing else. */
const orientationBlock = (n) => Buffer.from([
  0xff, 0xe1, 0, 34, ...Buffer.from('Exif\0\0MM'), 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, n, 0, 0, 0, 0, 0, 0,
]);

function cleanJpeg(b) {
  const head = [b.subarray(0, 2)];
  const rest = [];
  let orientation = 1;
  let hasPixels = false;
  let at = 2;
  while (at < b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1];
    if (marker === 0xff) { at += 1; continue; } // padding
    if (marker === 0xd9) break; // the end. Some phones put a video or a second picture after it.
    if (at + 4 > b.length) return null;
    let end = at + 2 + b.readUInt16BE(at + 2);
    if (end < at + 4 || end > b.length) return null;
    const data = b.subarray(at + 4, end);

    if (marker === 0xda) {
      // Pixels follow, up to the next real marker. FF00 and FFD0 to FFD7 are part of them.
      hasPixels = true;
      while (end < b.length && !(b[end] === 0xff && b[end + 1] !== 0 && !(b[end + 1] >= 0xd0 && b[end + 1] <= 0xd7))) end += 1;
    }
    const isExtra = (marker >= 0xe0 && marker <= 0xef) || marker === 0xfe;
    const isNeeded = (marker === 0xe0 && starts(data, 'JFIF\0')) || (marker === 0xe2 && starts(data, 'ICC_PROFILE\0')) || (marker === 0xee && starts(data, 'Adobe'));
    if (marker === 0xe1 && starts(data, 'Exif\0\0')) orientation = orientationOf(data);
    if (!isExtra || isNeeded) (marker === 0xe0 ? head : rest).push(b.subarray(at, end));
    at = end;
  }
  if (!hasPixels) return null;
  if (orientation > 1 && orientation <= 8) head.push(orientationBlock(orientation));
  return Buffer.concat([...head, ...rest, Buffer.from([0xff, 0xd9])]);
}

// Capital first letter: needed to draw the picture. These others change how it looks.
const PNG_LOOKS = new Set(['tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'cICP', 'sBIT', 'pHYs', 'bKGD', 'acTL', 'fcTL', 'fdAT']);

function cleanPng(b) {
  const parts = [b.subarray(0, 8)];
  for (let at = 8; at + 12 <= b.length;) {
    const type = b.toString('latin1', at + 4, at + 8);
    const end = at + 12 + b.readUInt32BE(at);
    if (end > b.length) return null;
    if (/^[A-Z]/.test(type) || PNG_LOOKS.has(type)) parts.push(b.subarray(at, end));
    if (type === 'IEND') return Buffer.concat(parts);
    at = end;
  }
  return null;
}

const WEBP_LOOKS = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);

function cleanWebp(b) {
  const parts = [Buffer.from(b.subarray(0, 12))];
  const fileEnd = 8 + b.readUInt32LE(4);
  if (fileEnd > b.length) return null;
  for (let at = 12; at < fileEnd;) {
    if (at + 8 > fileEnd) return null;
    const type = b.toString('latin1', at, at + 4);
    const size = b.readUInt32LE(at + 4);
    const end = at + 8 + size + (size % 2);
    if (end > fileEnd) return null;
    if (WEBP_LOOKS.has(type)) {
      const part = Buffer.from(b.subarray(at, end));
      if (type === 'VP8X' && size > 0) part[8] &= ~0x0c; // "has EXIF" and "has XMP" are no longer true
      parts.push(part);
    }
    at = end;
  }
  const clean = Buffer.concat(parts);
  clean.writeUInt32LE(clean.length - 8, 4);
  return clean;
}

// What the first bytes of each picture type look like. File names and browsers can lie about it.
const PICTURES = [
  { type: 'image/jpeg', ext: '.jpg', test: (b) => starts(b, '\xff\xd8\xff'), clean: cleanJpeg },
  { type: 'image/png', ext: '.png', test: (b) => starts(b, '\x89PNG\r\n\x1a\n'), clean: cleanPng },
  { type: 'image/webp', ext: '.webp', test: (b) => b.length >= 12 && starts(b, 'RIFF') && starts(b, 'WEBP', 8), clean: cleanWebp },
];

/** The picture without its hidden details, or null if it is not a JPEG, PNG or WebP. */
function cleanPhoto(bytes) {
  const kind = PICTURES.find((p) => p.test(bytes));
  const data = kind?.clean(bytes);
  return data ? { type: kind.type, ext: kind.ext, data } : null;
}

const typeOf = (file) => PICTURES.find((p) => file.endsWith(p.ext)).type;

module.exports = { cleanPhoto, typeOf };
