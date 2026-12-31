import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { buildVisualReportHtml, decodePng, diffImages, encodePng } from './visual-diff.mjs';
import { buildSpecimenPlan, parseVisualArgs, representativePages } from './visual-baseline.mjs';

function solidImage(width, height, rgbaTuple) {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = rgbaTuple[0];
    data[i * 4 + 1] = rgbaTuple[1];
    data[i * 4 + 2] = rgbaTuple[2];
    data[i * 4 + 3] = rgbaTuple[3];
  }
  return { width, height, data };
}

test('visual-diff encodes and decodes RGBA PNG buffers accurately and validates integrity', () => {
  const src = new Uint8Array(3 * 2 * 4);
  for (let i = 0; i < src.length; i += 1) src[i] = (i * 19) & 0xff;
  const png = encodePng(3, 2, src);
  const decoded = decodePng(png);
  assert.equal(decoded.width, 3);
  assert.equal(decoded.height, 2);
  assert.deepEqual(decoded.data, src);

  // Reject invalid signature
  assert.throws(() => decodePng(Buffer.from('not-a-png')), /无效的 PNG/);

  // Reject corrupted CRC
  const corrupted = Buffer.from(png);
  corrupted[corrupted.length - 16] ^= 0xff;
  assert.throws(() => decodePng(corrupted), /CRC/);
});

test('visual-diff decodes filtered 8-bit RGB PNG (Sub/Up/Average/Paeth)', () => {
  // Build a minimal valid 2x4 RGB (colorType 2) PNG exercising filters 0, 1, 2, 3, 4
  const width = 2;
  const height = 4;
  const pixels = [
    [10, 20, 30, 40, 50, 60],
    [15, 25, 35, 55, 65, 75],
    [20, 30, 40, 60, 70, 80],
    [25, 35, 45, 70, 80, 90],
  ];
  const filters = [1, 2, 3, 4]; // Sub, Up, Average, Paeth
  const raw = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y += 1) {
    const f = filters[y];
    const rowOff = y * (width * 3 + 1);
    raw[rowOff] = f;
    for (let x = 0; x < width * 3; x += 1) {
      const val = pixels[y][x];
      const left = x >= 3 ? pixels[y][x - 3] : 0;
      const up = y > 0 ? pixels[y - 1][x] : 0;
      const upLeft = y > 0 && x >= 3 ? pixels[y - 1][x - 3] : 0;
      let pred = 0;
      if (f === 1) pred = left;
      else if (f === 2) pred = up;
      else if (f === 3) pred = (left + up) >> 1;
      else if (f === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        pred = pa <= pb && pa <= pc ? left : (pb <= pc ? up : upLeft);
      }
      raw[rowOff + 1 + x] = (val - pred + 256) & 0xff;
    }
  }

  // Wrap raw IDAT using encodePng header style via helper chunk construction
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // RGB
  const idat = deflateSync(raw);
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }
  const chunk = (type, data) => {
    const t = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    let c = 0xffffffff;
    for (const buf of [t, data]) for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE((c ^ 0xffffffff) >>> 0, 0);
    return Buffer.concat([len, t, data, crcBuf]);
  };
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  const decoded = decodePng(png);
  assert.equal(decoded.width, 2);
  assert.equal(decoded.height, 4);
  assert.deepEqual([...decoded.data.subarray(0, 8)], [10, 20, 30, 255, 40, 50, 60, 255]);
  assert.deepEqual([...decoded.data.subarray(24, 32)], [25, 35, 45, 255, 70, 80, 90, 255]);
});

test('diffImages detects identical images, anti-aliasing tolerance, changed pixels, and dimension mismatch', () => {
  const base = solidImage(10, 10, [240, 244, 242, 255]);
  const same = solidImage(10, 10, [240, 244, 242, 255]);
  const identical = diffImages(base, same);
  assert.equal(identical.status, 'passed');
  assert.equal(identical.passed, true);
  assert.equal(identical.diffPixels, 0);
  assert.equal(identical.diffPng, null);

  // Within channelThreshold=8 -> treated as identical
  const jitter = solidImage(10, 10, [245, 240, 248, 255]);
  const tolerated = diffImages(base, jitter, { channelThreshold: 8, maxDiffRatio: 0.002 });
  assert.equal(tolerated.passed, true);
  assert.equal(tolerated.diffPixels, 0);

  // Mutate 2 pixels clearly beyond threshold -> 2% > 0.2% fails and emits valid diff PNG
  const mutated = solidImage(10, 10, [240, 244, 242, 255]);
  mutated.data[0] = 20;
  mutated.data[4] = 20;
  const changed = diffImages(base, mutated, { channelThreshold: 8, maxDiffRatio: 0.002 });
  assert.equal(changed.status, 'changed');
  assert.equal(changed.passed, false);
  assert.equal(changed.diffPixels, 2);
  assert.equal(changed.diffRatio, 0.02);
  assert.ok(Buffer.isBuffer(changed.diffPng));
  const diffDecoded = decodePng(changed.diffPng);
  assert.deepEqual([...diffDecoded.data.subarray(0, 4)], [225, 29, 72, 255]);

  // Dimension mismatch fails cleanly and highlights extra area
  const taller = solidImage(10, 12, [240, 244, 242, 255]);
  const mismatch = diffImages(base, taller);
  assert.equal(mismatch.status, 'dimension-mismatch');
  assert.equal(mismatch.passed, false);
  assert.equal(mismatch.sameSize, false);
  assert.equal(mismatch.diffPixels, 20);
  assert.ok(Buffer.isBuffer(mismatch.diffPng));
});

test('visual-baseline parses CLI flags, rejects invalid options, and builds specimen matrix', () => {
  const defaults = parseVisualArgs(['baseline']);
  assert.equal(defaults.mode, 'baseline');
  assert.equal(defaults.pages.length, representativePages.length);
  assert.deepEqual(defaults.themes, ['light', 'dark']);
  assert.deepEqual(defaults.viewports, ['desktop', 'narrow']);
  assert.equal(buildSpecimenPlan(defaults).length, representativePages.length * 4);

  const custom = parseVisualArgs([
    'compare',
    '--pages=overview,resources',
    '--themes=dark',
    '--viewports=narrow',
    '--threshold=0.01',
    '--channel-threshold=12',
    '--port=4520',
    '--skip-build',
  ]);
  assert.equal(custom.mode, 'compare');
  assert.equal(custom.maxDiffRatio, 0.01);
  assert.equal(custom.channelThreshold, 12);
  assert.equal(custom.port, 4520);
  assert.equal(custom.skipBuild, true);
  const plan = buildSpecimenPlan(custom);
  assert.deepEqual(plan.map(item => item.id), ['overview--dark--narrow', 'resources--dark--narrow']);

  assert.throws(() => parseVisualArgs([]), /用法/);
  assert.throws(() => parseVisualArgs(['compare', '--pages=unknown']), /未知代表页/);
  assert.throws(() => parseVisualArgs(['compare', '--themes=sepia']), /未知主题/);
  assert.throws(() => parseVisualArgs(['compare', '--viewports=tablet']), /未知视口/);
  assert.throws(() => parseVisualArgs(['compare', '--threshold=2']), /无效阈值/);
});

test('buildVisualReportHtml renders escaped report with relative image links', () => {
  const html = buildVisualReportHtml({
    generatedAt: '2026-12-31T12:00:00.000Z',
    passed: 1,
    total: 2,
    maxDiffRatio: 0.002,
    channelThreshold: 8,
    results: [
      {
        id: 'overview--light--desktop',
        route: '#/overview',
        theme: 'light',
        viewport: 'desktop',
        status: 'passed',
        currentSize: '1440x900',
        diffRatio: 0,
        baselineRel: '../../baseline/overview--light--desktop.png',
        currentRel: 'current/overview--light--desktop.png',
        diffRel: null,
      },
      {
        id: 'resources--dark--narrow',
        route: '#/resources',
        theme: 'dark',
        viewport: 'narrow',
        status: 'changed',
        currentSize: '390x844',
        diffRatio: 0.015,
        baselineRel: '../../baseline/resources--dark--narrow.png',
        currentRel: 'current/resources--dark--narrow.png',
        diffRel: 'diff/resources--dark--narrow.png',
      },
    ],
  });
  assert.match(html, /RadishUI 代表页视觉基线比对报告/);
  assert.match(html, /通过 1\/2/);
  assert.match(html, /diff\/resources--dark--narrow\.png/);
  assert.match(html, /无像素差异/);
});
