import { deflateSync, inflateSync } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffers) {
  let c = 0xffffffff;
  for (const buf of buffers) {
    for (let i = 0; i < buf.length; i += 1) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32([typeBuf, data]), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Decode an 8-bit non-interlaced RGB (type 2) or RGBA (type 6) PNG buffer
 * into tightly packed RGBA Uint8Array pixels.
 */
export function decodePng(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 33 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('无效的 PNG 文件签名。');
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatChunks = [];

  let offset = 8;
  while (offset + 12 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buffer.length) throw new Error(`PNG 块 ${type} 越界截断。`);
    const data = buffer.subarray(dataStart, dataEnd);
    const expectedCrc = buffer.readUInt32BE(dataEnd);
    const actualCrc = crc32([buffer.subarray(offset + 4, offset + 8), data]);
    if (expectedCrc !== actualCrc) throw new Error(`PNG 块 ${type} CRC 校验失败。`);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  if (width <= 0 || height <= 0) throw new Error('PNG 缺少合法 IHDR 尺寸。');
  if (bitDepth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`仅支持 8-bit 非隔行 RGB/RGBA PNG（实际 bitDepth=${bitDepth}, colorType=${colorType}, interlace=${interlace}）。`);
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idatChunks));
  if (raw.length < height * (stride + 1)) {
    throw new Error('PNG 像素数据长度不足。');
  }

  const rgba = new Uint8Array(width * height * 4);
  const prevRow = new Uint8Array(stride);
  const currRow = new Uint8Array(stride);

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * (stride + 1);
    const filter = raw[rowOffset];
    for (let x = 0; x < stride; x += 1) {
      const byte = raw[rowOffset + 1 + x];
      const left = x >= bpp ? currRow[x - bpp] : 0;
      const up = prevRow[x];
      const upLeft = x >= bpp ? prevRow[x - bpp] : 0;
      if (filter === 0) currRow[x] = byte;
      else if (filter === 1) currRow[x] = (byte + left) & 0xff;
      else if (filter === 2) currRow[x] = (byte + up) & 0xff;
      else if (filter === 3) currRow[x] = (byte + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) currRow[x] = (byte + paethPredictor(left, up, upLeft)) & 0xff;
      else throw new Error(`不支持的 PNG 扫描行滤波器：${filter}`);
    }

    const dstRow = y * width * 4;
    if (bpp === 4) {
      rgba.set(currRow, dstRow);
    } else {
      for (let px = 0; px < width; px += 1) {
        const srcIdx = px * 3;
        const dstIdx = dstRow + px * 4;
        rgba[dstIdx] = currRow[srcIdx];
        rgba[dstIdx + 1] = currRow[srcIdx + 1];
        rgba[dstIdx + 2] = currRow[srcIdx + 2];
        rgba[dstIdx + 3] = 255;
      }
    }
    prevRow.set(currRow);
  }

  return { width, height, data: rgba };
}

/**
 * Encode tightly packed RGBA pixels into an 8-bit RGBA PNG buffer.
 */
export function encodePng(width, height, rgba) {
  if (width <= 0 || height <= 0) throw new Error('PNG 编码尺寸必须为正整数。');
  const stride = width * 4;
  if (rgba.length !== height * stride) {
    throw new Error(`RGBA 像素长度不匹配：预期 ${height * stride}，实际 ${rgba.length}。`);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y += 1) {
    const dst = y * (stride + 1);
    raw[dst] = 0; // filter None
    raw.set(rgba.subarray(y * stride, (y + 1) * stride), dst + 1);
  }
  const compressed = deflateSync(raw, { level: 6 });

  return Buffer.concat([
    PNG_SIGNATURE,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Compare two decoded RGBA images and produce diff metrics plus a highlight PNG buffer.
 */
export function diffImages(baseline, current, options = {}) {
  const channelThreshold = options.channelThreshold ?? 8;
  const maxDiffRatio = options.maxDiffRatio ?? 0.002;
  const width = Math.max(baseline.width, current.width);
  const height = Math.max(baseline.height, current.height);
  const sameSize = baseline.width === current.width && baseline.height === current.height;
  const totalPixels = width * height;
  const diffRgba = new Uint8Array(totalPixels * 4);
  let diffPixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const inBase = x < baseline.width && y < baseline.height;
      const inCurr = x < current.width && y < current.height;
      const outIdx = (y * width + x) * 4;

      if (!inBase || !inCurr) {
        diffPixels += 1;
        diffRgba[outIdx] = 225;
        diffRgba[outIdx + 1] = 29;
        diffRgba[outIdx + 2] = 72;
        diffRgba[outIdx + 3] = 255;
        continue;
      }

      const bIdx = (y * baseline.width + x) * 4;
      const cIdx = (y * current.width + x) * 4;
      const dr = Math.abs(baseline.data[bIdx] - current.data[cIdx]);
      const dg = Math.abs(baseline.data[bIdx + 1] - current.data[cIdx + 1]);
      const db = Math.abs(baseline.data[bIdx + 2] - current.data[cIdx + 2]);
      const da = Math.abs(baseline.data[bIdx + 3] - current.data[cIdx + 3]);

      if (Math.max(dr, dg, db, da) > channelThreshold) {
        diffPixels += 1;
        diffRgba[outIdx] = 225;
        diffRgba[outIdx + 1] = 29;
        diffRgba[outIdx + 2] = 72;
        diffRgba[outIdx + 3] = 255;
      } else {
        const lum = Math.round(
          current.data[cIdx] * 0.299 + current.data[cIdx + 1] * 0.587 + current.data[cIdx + 2] * 0.114,
        );
        const faded = Math.round(255 - (255 - lum) * 0.25);
        diffRgba[outIdx] = faded;
        diffRgba[outIdx + 1] = faded;
        diffRgba[outIdx + 2] = faded;
        diffRgba[outIdx + 3] = 255;
      }
    }
  }

  const diffRatio = totalPixels > 0 ? diffPixels / totalPixels : 0;
  const passed = sameSize && diffRatio <= maxDiffRatio;
  const status = !sameSize ? 'dimension-mismatch' : (passed ? 'passed' : 'changed');

  return {
    status,
    passed,
    sameSize,
    width,
    height,
    baselineSize: `${baseline.width}x${baseline.height}`,
    currentSize: `${current.width}x${current.height}`,
    totalPixels,
    diffPixels,
    diffRatio,
    diffPng: diffPixels > 0 ? encodePng(width, height, diffRgba) : null,
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildVisualReportHtml(summary) {
  const rows = summary.results.map(item => {
    const pct = typeof item.diffRatio === 'number' ? `${(item.diffRatio * 100).toFixed(3)}%` : '—';
    const badgeColor = item.status === 'passed' ? '#157A5B' : (item.status === 'missing-baseline' ? '#B45309' : '#BE123C');
    return `<article class="card" data-status="${escapeHtml(item.status)}">
  <header class="card-head">
    <div>
      <h2>${escapeHtml(item.id)}</h2>
      <p>${escapeHtml(item.route)} · ${escapeHtml(item.theme)} · ${escapeHtml(item.viewport)} (${escapeHtml(item.currentSize ?? '')})</p>
    </div>
    <span class="badge" style="background:${badgeColor}">${escapeHtml(item.status)} · ${escapeHtml(pct)}</span>
  </header>
  <div class="grid">
    <figure><figcaption>Baseline</figcaption>${item.baselineRel ? `<img src="${escapeHtml(item.baselineRel)}" alt="baseline ${escapeHtml(item.id)}" loading="lazy">` : '<div class="empty">缺失基线</div>'}</figure>
    <figure><figcaption>Current</figcaption>${item.currentRel ? `<img src="${escapeHtml(item.currentRel)}" alt="current ${escapeHtml(item.id)}" loading="lazy">` : '<div class="empty">未采集</div>'}</figure>
    <figure><figcaption>Diff</figcaption>${item.diffRel ? `<img src="${escapeHtml(item.diffRel)}" alt="diff ${escapeHtml(item.id)}" loading="lazy">` : '<div class="empty">无像素差异</div>'}</figure>
  </div>
</article>`;
  }).join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>RadishUI 视觉基线比对报告</title>
<style>
  body { margin: 0; padding: 24px; font: 14px/1.5 -apple-system, BlinkMacSystemFont, sans-serif; background: #F7F8F7; color: #18221E; }
  h1 { margin: 0 0 8px; font-size: 20px; }
  .meta { color: #52605A; margin: 0 0 20px; }
  .card { background: #FFF; border: 1px solid #DDE3DF; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
  .card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }
  .card-head h2 { margin: 0; font-size: 15px; }
  .card-head p { margin: 2px 0 0; font-size: 12px; color: #52605A; }
  .badge { color: #FFF; border-radius: 999px; padding: 3px 10px; font-size: 12px; font-weight: 600; white-space: nowrap; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  figure { margin: 0; display: grid; gap: 6px; }
  figcaption { font-size: 12px; font-weight: 600; color: #52605A; }
  img { width: 100%; border: 1px solid #DDE3DF; border-radius: 6px; background: #FFF; }
  .empty { display: grid; place-items: center; min-height: 120px; border: 1px dashed #CBD5D0; border-radius: 6px; color: #52605A; font-size: 12px; }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
  <h1>RadishUI 代表页视觉基线比对报告</h1>
  <p class="meta">生成时间：${escapeHtml(summary.generatedAt)} · 通过 ${summary.passed}/${summary.total} · 阈值 ${(summary.maxDiffRatio * 100).toFixed(2)}%（单通道容差 ${summary.channelThreshold}）</p>
  ${rows}
</body>
</html>
`;
}
