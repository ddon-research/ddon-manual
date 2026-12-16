// Extracts missing button, controller, key, and mouse icons for the manual from the
// Season 2 DDON client (`D:\DDON_02030010\nativePC` by default) using `ddon-client-explorer.exe`.
// Writes into `recovered/manual/img/{ctrl,key}/` and records provenance in `recovered/SOURCES.md`.
// Never modifies `archive/`.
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

const ICONS = [
  // PS controller icons (from launcher/ui/l_gui_cmn.arc -> button_ps3.gfd)
  { folder: 'ctrl', file: 'sankaku.png', font: 'ps3', name: 'PAD_RU', label: '△' },
  { folder: 'ctrl', file: 'l2.png', font: 'ps3', name: 'PAD_L2', label: 'L2' },
  { folder: 'ctrl', file: 'l3.png', font: 'ps3', name: 'PAD_L3', label: 'L3' },
  { folder: 'ctrl', file: 'r3.png', font: 'ps3', name: 'PAD_R3', label: 'R3' },
  { folder: 'ctrl', file: 'start.png', font: 'ps3', name: 'PAD_START', label: 'START' },
  { folder: 'ctrl', file: 'houkou.png', font: 'ps3', name: 'PAD_KEY', label: '方向キー' },
  { folder: 'ctrl', file: 'zenhoukou.png', font: 'ps3', name: 'PAD_K_ARROW', label: '方向キー上下左右' },
  { folder: 'ctrl', file: 'jouge.png', font: 'ps3', name: 'PAD_K_UPDOWN', label: '方向キー上下' },
  { folder: 'ctrl', file: 'sayuu.png', font: 'ps3', name: 'PAD_K_SIDE', label: '方向キー左右' },

  // Windows gamepad icons (from ui/gui_cmn_win.arc -> button_win.gfd)
  { folder: 'ctrl', file: '1.png', font: 'win', name: 'PAD_RU', label: '1' },
  { folder: 'ctrl', file: '6.png', font: 'win', name: 'PAD_L2', label: '6' },
  { folder: 'ctrl', file: '10.png', font: 'win', name: 'PAD_START', label: '10' },
  { folder: 'ctrl', file: 'w_l.png', font: 'win', name: 'PAD_L3', label: 'Lボタン' },
  { folder: 'ctrl', file: 'w_r.png', font: 'win', name: 'PAD_R3', label: 'Rボタン' },

  // Keyboard & mouse icons (from ui/gui_cmn_win.arc -> button_win.gfd)
  { folder: 'key', file: 'c.png', font: 'win', name: 'KB_C', label: 'C' },
  { folder: 'key', file: 'ctrl.png', font: 'win', name: 'KB_CTRL', label: 'Ctrl' },
  { folder: 'key', file: 'end.png', font: 'win', name: 'KB_END', label: 'End' },
  { folder: 'key', file: 'enter.png', font: 'win', name: 'KB_ENTER', label: 'Enter' },
  { folder: 'key', file: 'f1.png', font: 'win', name: 'KB_F1', label: 'F1' },
  { folder: 'key', file: 'f8.png', font: 'win', name: 'KB_F8', label: 'F8' },
  { folder: 'key', file: 'f9.png', font: 'win', name: 'KB_F9', label: 'F9' },
  { folder: 'key', file: 'f10.png', font: 'win', name: 'KB_F10', label: 'F10' },
  { folder: 'key', file: 'f12.png', font: 'win', name: 'KB_F12', label: 'F12' },
  { folder: 'key', file: 'hidari.png', font: 'win', name: 'KB_ARW_L', label: '←' },
  { folder: 'key', file: 'migi.png', font: 'win', name: 'KB_ARW_R', label: '→' },
  { folder: 'key', file: 'ue.png', font: 'win', name: 'KB_ARW_T', label: '↑' },
  { folder: 'key', file: 'sita.png', font: 'win', name: 'KB_ARW_B', label: '↓' },
  { folder: 'key', file: 'home.png', font: 'win', name: 'KB_HOME', label: 'Home' },
  { folder: 'key', file: 'q.png', font: 'win', name: 'KB_Q', label: 'Q' },
  { folder: 'key', file: 'r.png', font: 'win', name: 'KB_R', label: 'R' },
  { folder: 'key', file: 'tab.png', font: 'win', name: 'KB_TAB', label: 'Tab' },
  { folder: 'key', file: 'v.png', font: 'win', name: 'KB_V', label: 'V' },
  { folder: 'key', file: 'lclick.png', font: 'win', name: 'MOUSE_CL_L', label: '左クリック' },
  { folder: 'key', file: 'rclick.png', font: 'win', name: 'MOUSE_CL_R', label: '右クリック' },
  { folder: 'key', file: 'wheelclick.png', font: 'win', name: 'MOUSE_WHL_1', label: 'マウスホイールボタン' },
];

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
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) {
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
        throw new Error(`Unsupported PNG format (${bitDepth}-bit, type ${colorType}) in ${filePath}`);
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc(height * (1 + stride));
  for (let y = 0; y < height; y++) {
    const dst = y * (1 + stride);
    raw[dst] = 0; // filter None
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

function cropTrim(img, u, v, tw, th) {
  const x0 = Math.max(0, u);
  const y0 = Math.max(0, v);
  const x1 = Math.min(img.width, u + tw);
  const y1 = Math.min(img.height, v + th);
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
    throw new Error(`Empty glyph crop at (${u}, ${v}, ${tw}x${th})`);
  }
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const srcStart = ((minY + y) * img.width + minX) * 4;
    out.set(img.rgba.subarray(srcStart, srcStart + w * 4), y * w * 4);
  }
  return { width: w, height: h, rgba: out };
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

if (!fs.existsSync(explorer)) {
  throw new Error(`Missing ddon-client-explorer at ${explorer}`);
}
if (!fs.existsSync(clientDir)) {
  throw new Error(`Missing Season 2 client folder at ${clientDir}`);
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ddon-buttons-'));
try {
  const rom = path.join(clientDir, 'rom');
  const arcPs3 = path.join(rom, 'launcher', 'ui', 'l_gui_cmn.arc');
  const arcWin = path.join(rom, 'ui', 'gui_cmn_win.arc');
  const arcCmn = path.join(rom, 'ui', 'gui_cmn.arc');

  const outPs3 = path.join(work, 'ps3');
  const outWin = path.join(work, 'win');
  const outCmn = path.join(work, 'cmn');

  runExplorer(['extract', arcPs3, outPs3, '--filter', '*button_ps3*']);
  runExplorer(['extract', arcWin, outWin, '--filter', '*button_win*']);
  runExplorer(['extract', arcCmn, outCmn, '--filter', '*ddobtn.gii*']);

  const pngPs3Dir = path.join(work, 'png_ps3');
  const pngWinDir = path.join(work, 'png_win');
  const jsonDir = path.join(work, 'json');
  fs.mkdirSync(pngPs3Dir, { recursive: true });
  fs.mkdirSync(pngWinDir, { recursive: true });
  fs.mkdirSync(jsonDir, { recursive: true });

  runExplorer(['texture', '--to', 'png', '--out', pngPs3Dir, ...findFiles(outPs3, '.tex')]);
  runExplorer(['texture', '--to', 'png', '--out', pngWinDir, ...findFiles(outWin, '.tex')]);
  runExplorer([
    'export',
    '--to',
    'json',
    '--out',
    jsonDir,
    ...findFiles(outPs3, '.gfd'),
    ...findFiles(outWin, '.gfd'),
    ...findFiles(outCmn, '.gii'),
  ]);

  const gii = JSON.parse(fs.readFileSync(path.join(jsonDir, 'ddobtn.gii.json'), 'utf8'));
  const codeByName = new Map(gii.data.class.gui_icon_info.V10000.icons.map((i) => [i.icon_name, i.code]));

  const gfdPs3 = Object.values(
    JSON.parse(fs.readFileSync(path.join(jsonDir, 'button_ps3.gfd.json'), 'utf8')).data.class.gui_font,
  )[0];
  const gfdWin = Object.values(
    JSON.parse(fs.readFileSync(path.join(jsonDir, 'button_win.gfd.json'), 'utf8')).data.class.gui_font,
  )[0];

  const loadPages = (gfd, pngDir) => {
    const base = path.win32.basename(gfd.texture_path);
    return Array.from({ length: gfd.texture_num }, (_, i) =>
      readPng(path.join(pngDir, `${base}_${String(i).padStart(2, '0')}_ID_HQ.png`)),
    );
  };

  const fonts = {
    ps3: {
      pages: loadPages(gfdPs3, pngPs3Dir),
      byCode: new Map(gfdPs3.chars.map((c) => [c.code, c])),
      source: 'rom/launcher/ui/l_gui_cmn.arc -> ui/00_font/button_ps3.gfd + button_ps3_00..02_ID_HQ.tex',
    },
    win: {
      pages: loadPages(gfdWin, pngWinDir),
      byCode: new Map(gfdWin.chars.map((c) => [c.code, c])),
      source: 'rom/ui/gui_cmn_win.arc -> ui/00_font/button_win.gfd + button_win_00..02_ID_HQ.tex',
    },
  };

  const rows = [];
  let written = 0;
  for (const item of ICONS) {
    const archiveTarget = path.join(archiveImg, item.folder, item.file);
    if (fs.existsSync(archiveTarget)) {
      throw new Error(`Refusing to shadow existing archive file ${archiveTarget}`);
    }
    const code = codeByName.get(item.name);
    if (code === undefined) throw new Error(`Missing icon code in ddobtn.gii for ${item.name}`);
    const font = fonts[item.font];
    const glyph = font.byCode.get(code);
    if (!glyph) throw new Error(`Missing glyph code ${code} (${item.name}) in ${item.font}`);
    const cropped = cropTrim(font.pages[glyph.texture_index], glyph.u, glyph.v, glyph.tw, glyph.th);
    const outPath = path.join(recoveredDir, item.folder, item.file);
    writePng(outPath, cropped.width, cropped.height, cropped.rgba);
    written++;
    rows.push(
      `| \`manual/img/${item.folder}/${item.file}\` | ${item.label} | \`${item.name}\` (${code}) | ${cropped.width}x${cropped.height} | \`${font.source}\` |`,
    );
  }

  const sourcesMd = [
    '# Recovered Manual Button & Key Icons',
    '',
    'Extracted verbatim from Capcom Season 2 client font atlases (`DDON_02030010`) using `ddon-client-explorer.exe` and `tools/extract-client-buttons.mjs`.',
    'Nothing under `archive/` is modified; `tools/port.mjs` falls back to `recovered/manual/` only when `archive/manual/` lacks an image.',
    '',
    '## Client Sources',
    '- Icon name -> glyph code table: `rom/ui/gui_cmn.arc` -> `ui/00_font/ddobtn.gii` (`rGUIIconInfo`)',
    '- PlayStation controller sheet: `rom/launcher/ui/l_gui_cmn.arc` -> `ui/00_font/button_ps3.gfd` + `button_ps3_00..02_ID_HQ.tex`',
    '- Windows gamepad / keyboard / mouse sheet: `rom/ui/gui_cmn_win.arc` -> `ui/00_font/button_win.gfd` + `button_win_00..02_ID_HQ.tex`',
    '',
    '## Extracted Files (' + written + ')',
    '| Manual Path | Label | `ddobtn.gii` Name | Size | Client Archive Source |',
    '|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(root, 'recovered', 'SOURCES.md'), sourcesMd, 'utf8');

  console.log(`Extracted ${written} recovered icons into ${recoveredDir}`);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
