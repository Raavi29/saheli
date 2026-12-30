const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cleanPhoto } = require('../src/photo');
const { SECRET, SCAN, jpeg, png, webp } = require('./helpers/pictures');

test('a JPEG keeps its pixels, colours and which way is up, and loses everything else', () => {
  for (const littleEndian of [false, true]) {
    const { type, data } = cleanPhoto(jpeg({ orientation: 6, littleEndian }));
    assert.equal(type, 'image/jpeg');
    assert.equal(data.includes(SECRET), false);
    assert.ok(data.includes('ICC_PROFILE'));
    assert.equal(data.indexOf(SCAN) !== data.lastIndexOf(SCAN), true, 'both scans are kept');
    assert.deepEqual(data.subarray(-2), Buffer.from([0xff, 0xd9]));
    const tag = data.indexOf(Buffer.from([0x01, 0x12, 0x00, 0x03]));
    assert.equal(data.readUInt16BE(tag + 8), 6, 'a sideways phone photo still turns the right way');
  }
});

test('an upright JPEG gets no EXIF block at all', () => {
  assert.equal(cleanPhoto(jpeg()).data.includes('Exif'), false);
});

test('a PNG loses its text and EXIF', () => {
  const { type, data } = cleanPhoto(png());
  assert.equal(type, 'image/png');
  assert.equal(data.includes(SECRET), false);
  assert.ok(data.includes('IHDR') && data.includes('pixels') && data.includes('IEND'));
});

test('a WebP loses its EXIF and XMP, and its header agrees', () => {
  const { type, data } = cleanPhoto(webp());
  assert.equal(type, 'image/webp');
  assert.equal(data.includes(SECRET), false);
  assert.ok(data.includes('ICCP') && data.includes('pixels'));
  assert.equal(data.readUInt32LE(4), data.length - 8);
  assert.equal(data[data.indexOf('VP8X') + 8], 0x30, 'only the EXIF and XMP bits are cleared');
});

test('cleaning twice changes nothing more', () => {
  for (const picture of [jpeg({ orientation: 8 }), png(), webp()]) {
    const { data } = cleanPhoto(picture);
    assert.deepEqual(cleanPhoto(data).data, data);
  }
});

test('what is not a picture, or is cut off inside a block, is refused', () => {
  for (const bad of [Buffer.alloc(0), Buffer.from('<script>alert(1)</script>'), jpeg().subarray(0, 30), png().subarray(0, 14), webp().subarray(0, 40), Buffer.from([0xff, 0xd8, 0xff])]) {
    assert.equal(cleanPhoto(bad), null, bad.toString('latin1'));
  }
});
