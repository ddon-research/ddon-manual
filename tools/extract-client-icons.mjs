// Extracts the remaining 71 missing UI icons (`status/`, `element/`, `mapicon/`, `statusicon/`)
// for the manual from Season 2 client archives (`D:\DDON_02030010\nativePC` by default) using
// `ddon-client-explorer.exe`. Writes into `recovered/manual/img/` and documents provenance in
// `recovered/SOURCES-ICONS.md`. Never modifies `archive/`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const root = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..',
);
const explorer =
  process.env.DDON_EXPLORER ||
  'D:\\ddon-client-explorer\\target\\release\\ddon-client-explorer.exe';
const clientDir = process.env.DDON_CLIENT_DIR || 'D:\\DDON_02030010\\nativePC';
const archiveImg = path.join(root, 'archive', 'manual', 'img');
const recoveredDir = path.join(root, 'recovered', 'manual', 'img');

// ---- minimal lossless PNG codec (RGBA 8-bit) ----------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function readPng(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`Not a PNG: ${filePath}`);
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idats = [];
  let off = 8;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString('ascii');
    const data = buf.subarray(off + 8, off + 8 + len);
    off += 12 + len;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
        throw new Error(`Unsupported PNG (${bitDepth}-bit, type ${colorType}) in ${filePath}`);
      }
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * bpp;
  const rgba = new Uint8Array(width * height * 4);
  const prevRow = new Uint8Array(stride);
  const currRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + stride);
    const filter = raw[rowStart];
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + 1 + x];
      const a = x >= bpp ? currRow[x - bpp] : 0;
      const b = prevRow[x];
      const c = x >= bpp ? prevRow[x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
      else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter}`);
      currRow[x] = recon;
    }
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      const src = x * bpp;
      rgba[dst] = currRow[src];
      rgba[dst + 1] = currRow[src + 1];
      rgba[dst + 2] = currRow[src + 2];
      rgba[dst + 3] = bpp === 4 ? currRow[src + 3] : 255;
    }
    prevRow.set(currRow);
  }
  return { width, height, rgba };
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function writePng(filePath, width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc(height * (1 + stride));
  for (let y = 0; y < height; y++) {
    const dst = y * (1 + stride);
    raw[dst] = 0;
    raw.set(rgba.subarray(y * stride, (y + 1) * stride), dst + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const out = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, out);
}

function cropTrim(img, x0, y0, x1, y1) {
  let minX = x1;
  let minY = y1;
  let maxX = -1;
  let maxY = -1;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (img.rgba[(y * img.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    throw new Error(`Empty crop [${x0},${y0},${x1},${y1}]`);
  }
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const s = ((minY + y) * img.width + minX) * 4;
    rgba.set(img.rgba.subarray(s, s + w * 4), y * w * 4);
  }
  return { width: w, height: h, rgba };
}

function centerOn(sprite, targetW, targetH) {
  const rgba = new Uint8Array(targetW * targetH * 4);
  const ox = Math.floor((targetW - sprite.width) / 2);
  const oy = Math.floor((targetH - sprite.height) / 2);
  for (let y = 0; y < sprite.height; y++) {
    const dy = oy + y;
    if (dy < 0 || dy >= targetH) continue;
    for (let x = 0; x < sprite.width; x++) {
      const dx = ox + x;
      if (dx < 0 || dx >= targetW) continue;
      const s = (y * sprite.width + x) * 4;
      const d = (dy * targetW + dx) * 4;
      rgba[d] = sprite.rgba[s];
      rgba[d + 1] = sprite.rgba[s + 1];
      rgba[d + 2] = sprite.rgba[s + 2];
      rgba[d + 3] = sprite.rgba[s + 3];
    }
  }
  return { width: targetW, height: targetH, rgba };
}

function blendOver(dst, dstW, sx, sy, sr, sg, sb, sa) {
  if (sa <= 0) return;
  const d = (sy * dstW + sx) * 4;
  const a = sa / 255;
  const da = dst[d + 3] / 255;
  const outA = a + da * (1 - a);
  if (outA <= 0) return;
  dst[d] = Math.round((sr * a + dst[d] * da * (1 - a)) / outA);
  dst[d + 1] = Math.round((sg * a + dst[d + 1] * da * (1 - a)) / outA);
  dst[d + 2] = Math.round((sb * a + dst[d + 2] * da * (1 - a)) / outA);
  dst[d + 3] = Math.round(outA * 255);
}

// Builds a game-accurate 26x26 statusicon badge using `hud00_ID.png` (`[0..27, 80..106]`) +
// `joutai_icon_ID.png` cell `(cell % 10, Math.floor(cell / 10))` + exact `icon_status.gui` colors.
function composeStatusIcon(hud, joutai, cell, theme) {
  const W = 26;
  const H = 26;
  const rgba = new Uint8Array(W * H * 4);
  const lerp = (u, d, t) => Math.round(u + (d - u) * t);

  // 1. Base gradient layer (`f_color_left` 13x26 mirrored across 26x26, using hud00 [14..27, 80..106])
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const tr = lerp(theme.up[0], theme.down[0], t) / 255;
    const tg = lerp(theme.up[1], theme.down[1], t) / 255;
    const tb = lerp(theme.up[2], theme.down[2], t) / 255;
    for (let x = 0; x < 25; x++) {
      const sx = x < 13 ? 14 + x : 24;
      const sy = 80 + y;
      const p = (sy * hud.width + sx) * 4;
      blendOver(
        rgba,
        W,
        x,
        y,
        Math.round(hud.rgba[p] * tr),
        Math.round(hud.rgba[p + 1] * tg),
        Math.round(hud.rgba[p + 2] * tb),
        hud.rgba[p + 3],
      );
    }
  }

  // 2. Frame border (`f_frame_left/center/right`, using hud00 [0..14, 80..106])
  const frameUp = [187, 159, 98];
  const frameDown = [20, 10, 0];
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const tr = lerp(frameUp[0], frameDown[0], t) / 255;
    const tg = lerp(frameUp[1], frameDown[1], t) / 255;
    const tb = lerp(frameUp[2], frameDown[2], t) / 255;
    for (let x = 0; x < 25; x++) {
      const sx = x < 7 ? x : x >= 18 ? 7 + (x - 18) : 7;
      const sy = 80 + y;
      const p = (sy * hud.width + sx) * 4;
      blendOver(
        rgba,
        W,
        x,
        y,
        Math.round(hud.rgba[p] * tr),
        Math.round(hud.rgba[p + 1] * tg),
        Math.round(hud.rgba[p + 2] * tb),
        hud.rgba[p + 3],
      );
    }
  }

  // 3. Status glyph mask (`joutai_icon_ID.png` 24x24 cell centered at (1, 1))
  const col = cell % 10;
  const row = Math.floor(cell / 10);
  const gx0 = col * 24;
  const gy0 = row * 24;
  const iconTint = theme.glyphTint || [215, 215, 215];
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      const p = ((gy0 + y) * joutai.width + (gx0 + x)) * 4;
      blendOver(
        rgba,
        W,
        x + 1,
        y + 1,
        Math.round((joutai.rgba[p] * iconTint[0]) / 255),
        Math.round((joutai.rgba[p + 1] * iconTint[1]) / 255),
        Math.round((joutai.rgba[p + 2] * iconTint[2]) / 255),
        joutai.rgba[p + 3],
      );
    }
  }
  return { width: W, height: H, rgba };
}

function runExplorer(args) {
  execFileSync(explorer, args, { stdio: 'inherit' });
}

function findFiles(dir, ext) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...findFiles(p, ext));
    else if (e.name.toLowerCase().endsWith(ext)) out.push(p);
  }
  return out;
}

function saveRecovered(relPath, img, rows, meta) {
  const archiveTarget = path.join(archiveImg, relPath);
  if (fs.existsSync(archiveTarget)) {
    throw new Error(`Refusing to shadow existing archive file ${archiveTarget}`);
  }
  const outPath = path.join(recoveredDir, relPath);
  writePng(outPath, img.width, img.height, img.rgba);
  rows.push(`| \`manual/img/${relPath}\` | ${meta.label} | ${img.width}x${img.height} | ${meta.source} |`);
}

if (!fs.existsSync(explorer)) throw new Error(`Missing ${explorer}`);
if (!fs.existsSync(clientDir)) throw new Error(`Missing ${clientDir}`);

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ddon-icons-'));
try {
  const rom = path.join(clientDir, 'rom');
  runExplorer(['extract', path.join(rom, 'ui', 'uGUIPartyList.arc'), path.join(work, 'party'), '--filter', '*icon_onlinest_ID.tex']);
  runExplorer(['extract', path.join(rom, 'ui', 'gui_cmn.arc'), path.join(work, 'cmn'), '--filter', '*hud00_ID.tex']);
  runExplorer(['extract', path.join(rom, 'ui', 'gui_cmn.arc'), path.join(work, 'cmn'), '--filter', '*joutai_icon_ID.tex']);
  runExplorer(['extract', path.join(rom, 'ui', 'gui_cmn.arc'), path.join(work, 'cmn'), '--filter', '*mmapicon01_ID.tex']);
  runExplorer(['extract', path.join(rom, 'ui', 'uGUIMap.arc'), path.join(work, 'map'), '--filter', '*mmapicon_ID.tex']);

  const pngDir = path.join(work, 'png');
  fs.mkdirSync(pngDir, { recursive: true });
  runExplorer(['texture', '--to', 'png', '--out', pngDir, ...findFiles(work, '.tex')]);

  const onlinest = readPng(path.join(pngDir, 'icon_onlinest_ID.png'));
  const hud = readPng(path.join(pngDir, 'hud00_ID.png'));
  const joutai = readPng(path.join(pngDir, 'joutai_icon_ID.png'));
  const mmap = readPng(path.join(pngDir, 'mmapicon_ID.png'));
  const mmap01 = readPng(path.join(pngDir, 'mmapicon01_ID.png'));

  const rows = [];

  // 1. status/* (9)
  const STATUS = [
    ['offline.png', [0, 0, 20, 20], 'オフライン'],
    ['online.png', [20, 0, 40, 20], 'オンライン'],
    ['away.png', [40, 0, 60, 20], '離席中'],
    ['busy.png', [60, 0, 80, 20], '取り込み中'],
    ['entryBoard.png', [80, 0, 100, 20], 'エントリーボード登録中'],
    ['facility.png', [100, 0, 120, 20], 'イベント中'],
    ['contents.png', [20, 20, 40, 40], 'コンテンツ中'],
    ['leader.png', [40, 20, 60, 40], 'パーティー参加中（リーダー）'],
    ['party.png', [60, 20, 80, 40], 'パーティー参加中（メンバー）'],
  ];
  for (const [file, r, label] of STATUS) {
    const img = centerOn(cropTrim(onlinest, r[0], r[1], r[2], r[3]), 20, 20);
    saveRecovered(`status/${file}`, img, rows, {
      label,
      source: '`rom/ui/uGUIPartyList.arc` -> `ui/00_common/icon_onlinest_ID.tex` + `icon_onlinest.gui`',
    });
  }

  // 2. element/* (8)
  const ELEMENTS = [
    ['honoo.png', [96, 96, 116, 116], '炎属性'],
    ['koori.png', [116, 96, 136, 116], '氷属性'],
    ['kaminari.png', [96, 116, 116, 136], '雷属性'],
    ['yami.png', [116, 116, 136, 136], '闇属性'],
    ['zan.png', [96, 136, 116, 156], '斬属性'],
    ['sei.png', [116, 136, 136, 156], '聖属性'],
    ['sha.png', [96, 156, 116, 176], '射属性'],
    ['da.png', [96, 176, 116, 196], '打属性'],
  ];
  for (const [file, r, label] of ELEMENTS) {
    const img = centerOn(cropTrim(hud, r[0], r[1], r[2], r[3]), 24, 24);
    saveRecovered(`element/${file}`, img, rows, {
      label,
      source: '`rom/ui/gui_cmn.arc` -> `ui/01_hud/hud00_ID.tex`',
    });
  }

  // 3. mapicon/* (9)
  const MAPICONS = [
    ['10.png', mmap, [0, 0, 28, 28], 'プレイヤー位置', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 0)'],
    ['07.png', mmap, [28, 0, 56, 28], 'パーティ', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 5)'],
    ['39.png', mmap, [112, 112, 140, 140], 'パーティ石化', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 6)'],
    ['38.png', mmap, [140, 112, 168, 140], 'パーティ消失', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 7)'],
    ['23.png', mmap, [112, 0, 140, 28], '敵', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 31)'],
    ['19.png', mmap01, [0, 50, 38, 92], '採集', '`rom/ui/gui_cmn.arc` -> `ui/02_map/mmapicon01_ID.tex` (`icon_map.gui` add_icon)'],
    ['26.png', mmap, [112, 28, 140, 56], 'ダンジョンへの入り口', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 68)'],
    ['34.png', mmap, [84, 28, 112, 56], '野良拠点の家', '`rom/ui/uGUIMap.arc` -> `ui/02_map/mmapicon_ID.tex` (`icon_map.gui` frame 67)'],
    ['37.png', mmap01, [54, 0, 91, 54], '目標地点', '`rom/ui/gui_cmn.arc` -> `ui/02_map/mmapicon01_ID.tex` (`icon_map.gui` frame 8)'],
  ];
  for (const [file, sheet, r, label, source] of MAPICONS) {
    const trimmed = cropTrim(sheet, r[0], r[1], r[2], r[3]);
    const size = Math.max(24, trimmed.width, trimmed.height);
    const img = centerOn(trimmed, size, size);
    saveRecovered(`mapicon/${file}`, img, rows, { label, source });
  }

  // 4. statusicon/* (45) — exact `icon_status.gui` theme colors + `joutai_icon_ID.tex` glyph cells
  const THEME = {
    debuff: { up: [119, 91, 133], down: [33, 16, 42], glyphTint: [215, 215, 215] },
    weak: { up: [140, 60, 60], down: [42, 16, 16], glyphTint: [255, 255, 255] },
    buff: { up: [118, 133, 90], down: [32, 41, 16], glyphTint: [215, 215, 215] },
    strong: { up: [200, 180, 90], down: [40, 30, 25], glyphTint: [255, 255, 255] },
  };
  const STATUS_ICONS = [
    ['48.png', 0, THEME.debuff, '毒'],
    ['47.png', 1, THEME.debuff, '遅延'],
    ['46.png', 2, THEME.debuff, '睡眠'],
    ['45.png', 3, THEME.debuff, '気絶'],
    ['44.png', 4, THEME.debuff, '水濡れ'],
    ['43.png', 5, THEME.debuff, '油濡れ'],
    ['42.png', 6, THEME.debuff, '封印'],
    ['41.png', 7, THEME.debuff, '呪い'],
    ['40.png', 8, THEME.debuff, '軟化'],
    ['39.png', 9, THEME.debuff, '石化'],
    ['38.png', 10, THEME.debuff, '延焼'],
    ['37.png', 11, THEME.debuff, '凍結'],
    ['36.png', 12, THEME.debuff, '感電'],
    ['35.png', 13, THEME.debuff, '聖吸'],
    ['34.png', 14, THEME.debuff, '闇霧'],
    ['32.png', 16, THEME.debuff, '炎防低下'],
    ['31.png', 17, THEME.debuff, '氷防低下'],
    ['30.png', 18, THEME.debuff, '氷防低下(雷防低下)'],
    ['29.png', 19, THEME.debuff, '聖防低下'],
    ['28.png', 20, THEME.debuff, '闇防低下'],
    ['27.png', 21, THEME.debuff, '物攻低下'],
    ['26.png', 22, THEME.debuff, '物防低下'],
    ['25.png', 23, THEME.debuff, '魔攻低下'],
    ['24.png', 24, THEME.debuff, '魔防低下'],
    ['02.png', 46, THEME.weak, '弱化'],
    ['23.png', 25, THEME.buff, '物攻上昇'],
    ['22.png', 26, THEME.buff, '物防上昇'],
    ['21.png', 27, THEME.buff, '魔攻上昇'],
    ['20.png', 28, THEME.buff, '魔防上昇'],
    ['19.png', 29, THEME.buff, '吹き飛ばし力上昇'],
    ['18.png', 30, THEME.buff, '耐久力上昇'],
    ['17.png', 31, THEME.buff, '生命治癒力上昇'],
    ['16.png', 32, THEME.buff, '炎防上昇'],
    ['15.png', 33, THEME.buff, '氷防上昇'],
    ['14.png', 34, THEME.buff, '雷防上昇'],
    ['13.png', 35, THEME.buff, '聖防上昇'],
    ['12.png', 36, THEME.buff, '闇防上昇'],
    ['11.png', 37, THEME.buff, '炎攻付加'],
    ['10.png', 38, THEME.buff, '氷攻付加'],
    ['09.png', 39, THEME.buff, '雷攻付加'],
    ['08.png', 40, THEME.buff, '聖攻付加'],
    ['07.png', 41, THEME.buff, '闇攻付加'],
    ['06.png', 42, THEME.buff, '体力上昇'],
    ['05.png', 43, THEME.buff, 'スタミナ上昇'],
    ['01.png', 47, THEME.strong, '強化'],
  ];
  for (const [file, cell, theme, label] of STATUS_ICONS) {
    const img = composeStatusIcon(hud, joutai, cell, theme);
    saveRecovered(`statusicon/${file}`, img, rows, {
      label,
      source: `\`rom/ui/gui_cmn.arc\` -> \`ui/00_common/joutai_icon_ID.tex\` (cell ${cell}) + \`ui/01_hud/hud00_ID.tex\` + \`icon_status.gui\``,
    });
  }

  const doc = [
    '# Recovered Manual Status, Element, Map & Status-Effect Icons',
    '',
    'Extracted from Capcom Season 2 client textures and `.gui` layout definitions (`DDON_02030010`) using `ddon-client-explorer.exe` and `tools/extract-client-icons.mjs`.',
    'Nothing under `archive/` is modified.',
    '',
    `## Extracted Files (${rows.length})`,
    '| Manual Path | Label | Size | Client Archive Source |',
    '|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(root, 'recovered', 'SOURCES-ICONS.md'), doc, 'utf8');

  console.log(`Extracted ${rows.length} recovered icons into ${recoveredDir}`);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
