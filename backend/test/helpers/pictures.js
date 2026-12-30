// Builds small pictures by hand, with location data hidden in every place a phone may put it.
const SECRET = 'GPS-SECRET';
const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const le32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const segment = (marker, ...parts) => { const data = Buffer.concat(parts.map((p) => Buffer.from(p))); return Buffer.concat([Buffer.from([0xff, marker]), u16(data.length + 2), data]); };

const SCAN = Buffer.concat([segment(0xda, [1, 2, 3]), Buffer.from([0x11, 0xff, 0x00, 0x22, 0xff, 0xd0, 0x33])]);
const TABLE = segment(0xdb, 'table');

/** littleEndian matters because phones write the EXIF block either way round. */
function exif(orientation, littleEndian) {
  const w16 = (n) => (littleEndian ? u16(n).swap16() : u16(n));
  const w32 = (n) => (littleEndian ? le32(n) : u32(n));
  return segment(0xe1, 'Exif\0\0', littleEndian ? 'II' : 'MM', w16(42), w32(8), w16(1), w16(0x0112), w16(3), w32(1), w16(orientation), w16(0), w32(0), SECRET);
}

function jpeg({ orientation = 1, littleEndian = false } = {}) {
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]), segment(0xe0, 'JFIF\0rest'), exif(orientation, littleEndian),
    segment(0xe1, `http://ns.adobe.com/xap/1.0/\0${SECRET}`), segment(0xe2, 'ICC_PROFILE\0colours'), segment(0xe2, `MPF\0${SECRET}`),
    segment(0xed, `Photoshop 3.0\0${SECRET}`), segment(0xfe, SECRET), TABLE, SCAN, TABLE, SCAN, Buffer.from([0xff, 0xd9]),
    Buffer.from(`a second picture or a short video ${SECRET}`),
  ]);
}

const pngChunk = (type, data) => Buffer.concat([u32(Buffer.byteLength(data)), Buffer.from(type), Buffer.from(data), u32(0)]);
const png = () => Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pngChunk('IHDR', 'size'), pngChunk('eXIf', SECRET), pngChunk('tEXt', SECRET),
  pngChunk('iTXt', SECRET), pngChunk('IDAT', 'pixels'), pngChunk('IEND', ''), Buffer.from(SECRET),
]);

const webpChunk = (type, data) => { const d = Buffer.from(data); return Buffer.concat([Buffer.from(type), le32(d.length), d, Buffer.alloc(d.length % 2)]); };
function webp() {
  const body = Buffer.concat([Buffer.from('WEBP'), webpChunk('VP8X', [0x3c, 0, 0, 0, 0, 0, 0, 0, 0, 0]), webpChunk('ICCP', 'odd'), webpChunk('VP8 ', 'pixels'), webpChunk('EXIF', SECRET), webpChunk('XMP ', SECRET)]);
  return Buffer.concat([Buffer.from('RIFF'), le32(body.length), body]);
}

module.exports = { SECRET, SCAN, jpeg, png, webp, exif, segment };
