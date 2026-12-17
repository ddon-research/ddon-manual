// Ports the archived manual (archive/manual) to Docusaurus: one MDX page per original page,
// the sidebar from the original left menu (menu.html), the images into static/img, and a
// no-JavaScript fallback (static/nojs) for old embedded browsers. Every text node is kept as the
// archive has it; only markup is translated to JSX. Run: npm run port.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parse } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archive = path.join(root, 'archive', 'manual');
const recovered = path.join(root, 'recovered', 'manual');
const docsDir = path.join(root, 'docs');
const staticImg = path.join(root, 'static', 'img');
const nojsDir = path.join(root, 'static', 'nojs');
const nojsEnDir = path.join(root, 'static', 'nojs-en');

// Pages that are not manual pages: the left menu (the sidebar) and two captured 404 pages.
const SKIP = new Set(['menu.html']);

const report = { pages: [], missingImages: new Map(), missingPages: new Map(), external: new Map(), notInMenu: [] };

// ---- tree helpers -------------------------------------------------------------------------
const attr = (n, name) => n.attrs?.find((a) => a.name === name)?.value;
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
function* walk(n) {
  yield n;
  for (const c of n.childNodes || []) yield* walk(c);
  if (n.content) yield* walk(n.content);
}
const find = (n, pred) => {
  for (const x of walk(n)) if (pred(x)) return x;
  return null;
};
const textOf = (n) => [...walk(n)].filter((x) => x.nodeName === '#text').map((x) => x.value).join('');

// ---- references ---------------------------------------------------------------------------
const pageSourceDir = (name) => {
  if (SKIP.has(name)) return null;
  if (fs.existsSync(path.join(archive, name))) return archive;
  if (fs.existsSync(path.join(recovered, name))) return recovered;
  return null;
};
const allManualHtmlFiles = () => {
  const s = new Set(fs.readdirSync(archive).filter((f) => f.endsWith('.html') && !SKIP.has(f)));
  if (fs.existsSync(recovered)) {
    for (const f of fs.readdirSync(recovered)) if (f.endsWith('.html') && !SKIP.has(f)) s.add(f);
  }
  return [...s].sort();
};
const archived = (name) => pageSourceDir(name) !== null;
// The pages the archive lacks that a page or the menu links: each gets a stub page at its
// original slug (stubPage below), so every link resolves. Filled by the pre-pass of the run.
const STUBS = new Set();
const pageExists = (name) => archived(name) || STUBS.has(name);
const slugOf = (name) => (name === 'index.html' ? '/' : '/' + name.replace(/\.html$/, ''));

// Resolves a page link of `from` to {kind: 'page'|'anchor'|'missing'|'external', ...}.
function resolveLink(href, from) {
  if (!href) return { kind: 'none' };
  if (href.startsWith('#')) return { kind: 'anchor', to: href };
  if (/^(https?:)?\/\//.test(href) || href.startsWith('mailto:')) return { kind: 'external', to: href };
  if (href.startsWith('javascript:')) return { kind: 'none' };
  let [p, frag] = href.split('#');
  p = p.split('?')[0];
  p = p.replace(/^\/manual\//, '').replace(/^\.\//, '');
  if (p === '' || p === '/manual' || p === '/manual/' || p === './') p = 'index.html';
  if (p.startsWith('/')) return { kind: 'missing', to: href };
  if (!p.endsWith('.html')) return { kind: 'missing', to: href };
  if (!pageExists(p)) return { kind: 'missing', to: p };
  if (STUBS.has(p)) note(report.missingPages, p, from);
  return { kind: 'page', to: slugOf(p) + (frag ? '#' + frag : ''), file: p, stub: STUBS.has(p) };
}

// The archive file an image path of a page names, relative to static/img, or null if missing.
function resolveImage(src) {
  if (!src) return null;
  let p = src.split('?')[0];
  // The site's other folders, named relative (../common/) or from the host's root (/common/, /search/).
  const sibling = /^(?:\.\.\/|\/)(common|search)\/(.+)$/.exec(p);
  if (sibling) {
    const [, dir, rel] = sibling;
    const from = path.join(root, 'archive', dir, rel);
    return fs.existsSync(from) ? { rel: dir + '/' + rel, from } : { missing: '/' + dir + '/' + rel };
  }
  p = p.replace(/^\/manual\//, '').replace(/^\.\//, '');
  if (/^(https?:)?\/\//.test(p) || p.startsWith('/')) return { missing: src };
  const file = path.join(archive, p);
  if (fs.existsSync(file)) return { rel: p.replace(/^img\//, ''), from: file };
  const recoveredFile = path.join(recovered, p);
  if (fs.existsSync(recoveredFile)) return { rel: p.replace(/^img\//, ''), from: recoveredFile };
  return { missing: '/manual/' + p };
}

const note = (map, key, page) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(page);
};

// ---- JSX serialisation --------------------------------------------------------------------
const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'col', 'area', 'source', 'wbr']);
const RENAME = {
  class: 'className', for: 'htmlFor', colspan: 'colSpan', rowspan: 'rowSpan', cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing', valign: 'vAlign', bgcolor: 'bgColor', tabindex: 'tabIndex', maxlength: 'maxLength',
  readonly: 'readOnly', frameborder: 'frameBorder', usemap: 'useMap', nowrap: 'noWrap',
};
const DROP = (name) => name.startsWith('on') || name === 'style' && false;
const SAFE_TEXT = /^[^{}<>*_`[\]\\~#|!&$:]*$/;
// Elements whose whitespace-only text children React refuses (a hydration error).
const NO_TEXT = new Set(['table', 'tbody', 'thead', 'tfoot', 'tr', 'colgroup']);

function jsString(s) {
  return '{' + JSON.stringify(s) + '}';
}
function text(s) {
  const t = s.replace(/\s+/g, ' ');
  if (t === ' ' || t === '') return t;
  if (SAFE_TEXT.test(t) && !/^\s*([-+>]|\d+[.)])/.test(t)) return t;
  return jsString(t);
}
function styleObject(css) {
  const out = [];
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k) continue;
    const key = k.startsWith('--') ? JSON.stringify(k) : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out.push(`${/^[A-Za-z]\w*$/.test(key) ? key : JSON.stringify(key)}: ${JSON.stringify(v)}`);
  }
  return `{{${out.join(', ')}}}`;
}
function attrs(n, skip = []) {
  const out = [];
  for (const a of n.attrs || []) {
    if (skip.includes(a.name) || DROP(a.name)) continue;
    const name = RENAME[a.name] || a.name;
    if (CTX && TRANSLATED_ATTRS.has(a.name) && JA.test(a.value)) {
      const trVal = translateLabel(a.value);
      out.push(/[\n\r\t"\\]/.test(trVal) ? `${name}={${JSON.stringify(trVal)}}` : `${name}=${JSON.stringify(trVal)}`);
      continue;
    }
    if (a.name === 'style') out.push(`style=${styleObject(a.value)}`);
    // JSX reads no escapes in a quoted attribute: a value with a newline (the platform logos'
    // SVG paths), a quote or a backslash goes in as a JS string, or its path breaks there.
    else if (/[\n\r\t"\\]/.test(a.value)) out.push(`${name}={${JSON.stringify(a.value)}}`);
    else out.push(`${name}=${JSON.stringify(a.value)}`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}

// The English rendering (CTX set): each run of inline nodes holding Japanese is one segment,
// translated whole from i18n/en/text (translateRun); the markup is the original's.
function children(n, page) {
  const kids = n.childNodes || [];
  if (!CTX || CTX.raw) return kids.map((c) => jsx(c, page)).join('');
  if (n.tagName === 'style' || n.tagName === 'svg') return kids.map((c) => jsx(c, page)).join('');
  return runsOf(kids).map((run) => (isInline(run[0]) ? translateRun(run, page) : jsx(run[0], page))).join('');
}

function jsx(n, page, override) {
  if (n.nodeName === '#text') return NO_TEXT.has(n.parentNode?.tagName) && !n.value.trim() ? '' : text(n.value);
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (!tag) return children(n, page);
  if (tag === 'script' || tag === 'noscript' || tag === 'form' && hasClass(n, 'search')) return '';
  const kids = override || (() => children(n, page));
  if (tag === 'a') {
    const r = resolveLink(attr(n, 'href'), page);
    const rest = attrs(n, ['href', 'target']);
    if (r.kind === 'page') return `<Link to=${JSON.stringify(r.to)}${rest}>${kids()}</Link>`;
    if (r.kind === 'anchor') return `<a href=${JSON.stringify(r.to)}${rest}>${kids()}</a>`;
    if (r.kind === 'missing') {
      note(report.missingPages, r.to, page);
      return `<MissingLink page=${JSON.stringify(r.to)}>${kids()}</MissingLink>`;
    }
    if (r.kind === 'external') {
      note(report.external, r.to, page);
      return `<span className="external-link">${kids()}</span>`;
    }
    return `<span${rest}>${kids()}</span>`;
  }
  if (tag === 'img') {
    const src = attr(n, 'src') || attr(n, 'data-src');
    const r = resolveImage(src);
    const rest = attrs(n, ['src', 'data-src', 'data-sp']);
    if (!r) return '';
    if (r.missing) {
      note(report.missingImages, r.missing, page);
      return `<MissingImg src=${JSON.stringify(r.missing)}${rest} />`;
    }
    copyImage(r);
    return `<Img src=${JSON.stringify(r.rel)}${rest} />`;
  }
  if (tag === 'h2' && !override) {
    const pt = parsePlatformText(textOf(n));
    if (pt) {
      return `<h2${attrs(n)}>${pt.map(([plat, val]) => `<span className="FLT_${plat}">${text(CTX ? translateLabel(val, CTX.page) : val)}</span>`).join('')}</h2>`;
    }
  }
  if (VOID.has(tag)) return `<${tag}${attrs(n)} />`;
  if (tag === 'table' && !(n.childNodes || []).some((c) => c.tagName === 'tbody' || c.tagName === 'thead')) {
    return `<table${attrs(n)}><tbody>${kids()}</tbody></table>`;
  }
  return `<${tag}${attrs(n)}>${kids()}</${tag}>`;
}

// ---- the English locale: segments and their translations -----------------------------------
// A segment is a run of inline nodes (text and inline elements) that holds Japanese, written as
// its text with each element a numbered tag: `<1>ジャンプ</1>ボタンを押す`; an element without
// Japanese is a closed tag `<2/>` drawn whole. Its key is the SHA-1 of that text (8 hex digits).
// i18n/en/source/<page>.tsv lists each page's new segments (key, Japanese; written here);
// i18n/en/text/*.tsv hold the translations (key, English with the same tags; hand-written).
// A page whose every segment has a translation gets its English page; the others fall back to
// the Japanese page (Docusaurus serves the default locale's doc).
const JA = /[　-ヿ㐀-鿿＀-￯]/;
const INLINE = new Set(['a', 'span', 'strong', 'b', 'em', 'i', 'u', 'br', 'img', 'font', 'small', 'big', 'sup', 'sub', 's', 'svg', 'label', 'input']);
const TRANSLATED_ATTRS = new Set(['alt', 'title', 'placeholder']);
const isInline = (n) => n.nodeName === '#text' || n.nodeName === '#comment'
  || INLINE.has(n.tagName) && (n.tagName === 'svg' || (n.childNodes || []).every(isInline));
const keyOf = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const i18nDir = path.join(root, 'i18n', 'en');
const EN = new Map();
for (const f of fs.existsSync(path.join(i18nDir, 'text')) ? fs.readdirSync(path.join(i18nDir, 'text')).sort() : []) {
  for (const line of fs.readFileSync(path.join(i18nDir, 'text', f), 'utf8').split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const tab = line.indexOf('\t');
    if (tab < 0) throw new Error(`i18n/en/text/${f}: no tab in: ${line}`);
    EN.set(line.slice(0, tab), line.slice(tab + 1));
  }
}
// The segments seen so far (key -> {src, page}) and the rendering's state: null for Japanese.
const SEEN = new Map();
let CTX = null;
// Each page's untranslated segments, whichever page first had them: i18n/en/source/_missing.tsv.
const MISSING_BY_PAGE = [];
const seenSegment = (src, page) => {
  const key = keyOf(src);
  if (!SEEN.has(key)) SEEN.set(key, { src, page });
  return key;
};

// A label or attribute value: its translation, or the Japanese with the page marked incomplete.
function translateLabel(ja, page = CTX?.page || '_labels') {
  const src = ja.replace(/\s+/g, ' ').trim();
  const en = EN.get(seenSegment(src, page));
  if (en == null) {
    if (CTX) { CTX.missing++; MISSING_BY_PAGE.push(`${CTX.page}\t${keyOf(src)}\t${src}`); }
    return ja;
  }
  return en;
}

function runsOf(kids) {
  const runs = [];
  let run = null;
  for (const c of kids) {
    if (isInline(c)) { if (!run) runs.push(run = []); run.push(c); } else { run = null; runs.push([c]); }
  }
  return runs;
}

function segmentOf(run) {
  const els = [];
  const enc = (n) => {
    if (n.nodeName === '#text') return n.value.replace(/\s+/g, ' ');
    if (n.nodeName === '#comment') return '';
    els.push(n);
    const k = els.length;
    if (!JA.test(textOf(n)) || n.tagName === 'svg') return `<${k}/>`;
    return `<${k}>${(n.childNodes || []).map(enc).join('')}</${k}>`;
  };
  const full = run.map(enc).join('');
  return { src: full.trim(), lead: /^\s/.test(full), trail: /\s$/.test(full), els };
}

// Parses a translation into text and tag nodes; a tag must be one of the segment's.
function parseEn(en, els, key) {
  const root = { kids: [] };
  const stack = [root];
  for (const tok of en.split(/(<\/?\d+\/?>)/)) {
    if (!tok) continue;
    const m = /^<(\/?)(\d+)(\/?)>$/.exec(tok);
    if (!m) { stack.at(-1).kids.push(tok); continue; }
    const k = Number(m[2]);
    if (!els[k - 1]) throw new Error(`i18n/en/text: ${key}: tag ${k} is not in the segment`);
    if (m[3]) stack.at(-1).kids.push({ k, closed: true });
    else if (!m[1]) { const node = { k, kids: [] }; stack.at(-1).kids.push(node); stack.push(node); }
    else if (stack.pop().k !== k) throw new Error(`i18n/en/text: ${key}: tag ${k} closes out of order`);
  }
  if (stack.length !== 1) throw new Error(`i18n/en/text: ${key}: a tag is not closed`);
  return root.kids;
}

// A run's translation, drawn by a renderer: JSX for the Docusaurus pages, HTML for the
// no-JavaScript copy (its node renderer and its text escape).
const JSX = { node: (n, page, override) => jsx(n, page, override), text: (s) => text(s) };
function translateRun(run, page, r = JSX) {
  const jsx = r.node;
  const text = r.text;
  const seg = segmentOf(run);
  if (!JA.test(seg.src)) return run.map((c) => jsx(c, page)).join('');
  const key = seenSegment(seg.src, CTX.page);
  const en = EN.get(key);
  if (en == null) {
    // Untranslated: the Japanese run as it is, its inner runs no segments of their own.
    CTX.missing++;
    MISSING_BY_PAGE.push(`${CTX.page}\t${key}\t${seg.src}`);
    CTX.raw = true;
    const ja = run.map((c) => jsx(c, page)).join('');
    CTX.raw = false;
    return ja;
  }
  const draw = (nodes) => nodes.map((x) => {
    if (typeof x === 'string') return text(x);
    const el = seg.els[x.k - 1];
    return x.closed ? jsx(el, page) : jsx(el, page, () => draw(x.kids));
  }).join('');
  return (seg.lead ? ' ' : '') + draw(parseEn(en, seg.els, key)) + (seg.trail ? ' ' : '');
}

const copied = new Set();
function copyImage(r) {
  if (copied.has(r.rel)) return;
  copied.add(r.rel);
  const dst = path.join(staticImg, r.rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(r.from, dst);
}

// ---- content of one page ------------------------------------------------------------------
function contentNodes(doc) {
  const start = find(doc, (x) => x.nodeName === '#comment' && x.data.includes('本文　ここから'));
  if (start) {
    const sib = start.parentNode.childNodes;
    const out = [];
    for (let i = sib.indexOf(start) + 1; i < sib.length; i++) {
      if (sib[i].nodeName === '#comment' && sib[i].data.includes('本文　ここまで')) break;
      out.push(sib[i]);
    }
    return out;
  }
  const contents = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'contents'));
  return (contents?.childNodes || []).filter((x) => !(x.tagName === 'nav' && hasClass(x, 'subnav_sp')));
}

function parsePlatformText(s) {
  const t = (s || '').replace(/\s+/g, ' ').trim();
  if (!/^PS3=.+&PS4=.+&Windows=.+$/.test(t)) return null;
  return t.split('&').map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; });
}

function titleOf(doc, nodes) {
  for (const n of nodes) {
    const h = find(n, (x) => x.tagName === 'h2');
    if (h) {
      const t = textOf(h).replace(/\s+/g, ' ').trim();
      const pt = parsePlatformText(t);
      return pt ? pt.find(([p]) => p === 'Windows')[1] : t;
    }
  }
  const t = find(doc, (x) => x.tagName === 'title');
  return t ? textOf(t).split('｜')[0].trim() : '';
}

// ---- the left menu ------------------------------------------------------------------------
function readMenu() {
  const doc = parse(fs.readFileSync(path.join(archive, 'menu.html'), 'utf8'));
  const cats = [];
  for (const dl of walk(doc)) {
    if (dl.tagName !== 'dl' || !hasClass(dl, 'accordion')) continue;
    const dt = (dl.childNodes || []).find((x) => x.tagName === 'dt');
    const read = find(dt, (x) => hasClass(x, 'read'));
    const label = textOf(read || dt).replace(/\s+/g, ' ').trim();
    // The section's title image (manual.layout.css .title_howto …): the sidebar draws it.
    const title = (attr(read || dt, 'class') || '').split(/\s+/).find((c) => c.startsWith('title_'));
    const items = [];
    for (const dd of dl.childNodes || []) {
      if (dd.tagName !== 'dd') continue;
      for (const a of walk(dd)) {
        if (a.tagName !== 'a') continue;
        const r = resolveLink(attr(a, 'href'), 'menu.html');
        const label = textOf(a).replace(/\s+/g, ' ').trim();
        const platforms = (attr(dd, 'class') || '').split(/\s+/).filter((c) => c.startsWith('FLT_'));
        if (r.kind === 'page') items.push({ file: r.file, to: r.to, label, platforms, missing: r.stub });
        else if (r.kind === 'missing') {
          note(report.missingPages, r.to, 'menu.html');
          // A menu entry whose page the archive lacks still heads the pages of its submenu.
          items.push({ file: r.to, label, platforms, missing: true });
        }
      }
    }
    cats.push({ label, title, items });
  }
  return cats;
}

// ---- the run ------------------------------------------------------------------------------
fs.rmSync(docsDir, { recursive: true, force: true });
fs.rmSync(staticImg, { recursive: true, force: true });
fs.rmSync(nojsDir, { recursive: true, force: true });
fs.rmSync(nojsEnDir, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });
fs.mkdirSync(nojsDir, { recursive: true });
fs.mkdirSync(nojsEnDir, { recursive: true });

// The pre-pass: every page the archive lacks that a page's content, its submenu or the menu
// links becomes a stub, titled by the menu entry, the submenu entry or the link that names it
// (that order).
const stubLabels = new Map();
const labelStub = (href, from, label, rank) => {
  const r = resolveLink(href, from);
  if (r.kind !== 'missing' || !/^[\w-]+\.html$/.test(r.to) || !label) return;
  STUBS.add(r.to);
  note(report.missingPages, r.to, rank === 1 ? from + ' (submenu)' : from);
  const l = stubLabels.get(r.to);
  if (!l || l.rank > rank) stubLabels.set(r.to, { label, rank });
};
for (const f of ['menu.html', ...allManualHtmlFiles()]) {
  const raw = fs.readFileSync(path.join(pageSourceDir(f) || archive, f), 'utf8');
  const doc = parse(raw);
  const inside = f === 'menu.html' ? [doc] : contentNodes(doc);
  for (const n of inside) for (const a of walk(n)) {
    if (a.tagName === 'a') labelStub(attr(a, 'href'), f, textOf(a).replace(/\s+/g, ' ').trim(), f === 'menu.html' ? 0 : 2);
  }
  if (f !== 'menu.html') for (const [h, label] of groupOf(doc, raw)) labelStub(h, f, label, 1);
}

const menu = readMenu();
const order = [];
const seen = new Set();
for (const c of menu) for (const it of c.items) if (!seen.has(it.file)) { seen.add(it.file); order.push(it); }

const enDocsDir = path.join(i18nDir, 'docusaurus-plugin-content-docs', 'current');
fs.rmSync(enDocsDir, { recursive: true, force: true });
fs.mkdirSync(enDocsDir, { recursive: true });
const english = { pages: [], untranslated: [] };
const englishSearch = [];
const textOfJsx = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\{"((?:[^"\\]|\\.)*)"\}/g, (_, t) => JSON.parse(`"${t}"`))
  .replace(/\s+/g, ' ').trim();
function writePage(dir, id, file, title, body, origin) {
  const front = [
    '---',
    `id: ${id}`,
    `title: ${JSON.stringify(title)}`,
    `slug: ${JSON.stringify(slugOf(file))}`,
    file === 'index.html' ? `sidebar_label: ${JSON.stringify(dir === docsDir ? 'トップ' : 'Top')}` : null,
    // The page's own h2 banner is its title, as in the original: no h1 above it.
    'hide_title: true',
    `custom_edit_url: null`,
    '---',
  ].filter(Boolean).join('\n');
  // The body goes on lines of its own: one JSX tree, so MDX reads no Markdown inside it. The
  // frame (header bar, breadcrumb, submenu, footer) is the theme's (src/theme/DocItem/Layout).
  const mdx = `${front}\n\n{/* ${origin} by tools/port.mjs: edit the port, not this file. */}\n\n<div className="contents">\n${body}\n</div>\n`;
  fs.writeFileSync(path.join(dir, id + '.mdx'), mdx);
}

const pages = allManualHtmlFiles();
const titles = {};
const bodies = {};
// The left menu's keyword search (src/components/SearchBox) reads each page's title and text.
const search = [];
// Each page's own submenu, [file, label] in order: the old pages' nav.subnav, the newer pages'
// setManualSubmenu(new Array([...], ...)) call.
const groups = {};
function groupOf(doc, raw) {
  const call = raw.match(/setManualSubmenu\(new Array\(([\s\S]*?)\)\);/);
  if (call) return [...call[1].matchAll(/\['([^']+)','([^']+)'\]/g)].map((m) => [m[1], m[2]]);
  const nav = find(doc, (x) => x.tagName === 'nav' && hasClass(x, 'subnav'));
  if (!nav) return [];
  return [...walk(nav)].filter((x) => x.tagName === 'a').map((a) => [attr(a, 'href'), textOf(a).replace(/\s+/g, ' ').trim()]);
}
for (const file of pages) {
  const raw = fs.readFileSync(path.join(pageSourceDir(file), file), 'utf8');
  const doc = parse(raw);
  const nodes = contentNodes(doc);
  groups[file] = groupOf(doc, raw);
  const body = nodes.map((n) => jsx(n, file)).join('').replace(/\n{2,}/g, '\n').trim();
  const title = titleOf(doc, nodes);
  titles[file] = title;
  bodies[file] = { nodes, body };
  const id = file === 'index.html' ? 'index' : file.replace(/\.html$/, '');
  writePage(docsDir, id, file, title, body, `Ported from archive/manual/${file}`);
  report.pages.push(file);
  search.push({ id: id === 'index' ? '' : id, title, text: nodes.map(textOf).join(' ').replace(/\s+/g, ' ').trim() });
  // The English page: every segment translated, or none (the Japanese page stands in).
  CTX = { page: id, missing: 0 };
  const enBody = nodes.map((n) => jsx(n, file)).join('').replace(/\n{2,}/g, '\n').trim();
  const enTitle = translateLabel(title);
  const missing = CTX.missing;
  CTX = null;
  if (missing) { english.untranslated.push(`${id} (${missing})`); continue; }
  english.pages.push(id);
  const head = file === 'index.html' ? '<TranslationNote />\n' : '';
  writePage(enDocsDir, id, file, enTitle, head + enBody, `Translated from archive/manual/${file} (i18n/en/text)`);
  englishSearch.push({ id: id === 'index' ? '' : id, title: enTitle, text: textOfJsx(enBody) });
}

// The sidebar: the top page, then the menu's categories in its order; a menu page with a
// submenu becomes a category of its own, its page the category's link.
const placed = new Set(['index.html', ...seen]);
// The submenu a menu entry heads: its page's own, or for a page the archive lacks, the submenu of
// the pages that name it first.
const JOB_GROUPS = new Set(['Fighter.html', 'Priest.html', 'ShieldSage.html']);
const groupHeadedBy = (it) => {
  if (it.file === 'Job.html') return [['Job.html', titles['Job.html'] || 'ジョブとは？']];
  const cands = pages.filter((f) => groups[f]?.[0]?.[0] === it.file).map((f) => groups[f]);
  if (!it.missing && groups[it.file]?.length) cands.unshift(groups[it.file]);
  cands.sort((a, b) => b.length - a.length);
  let res = (cands[0] || []).slice();
  if (it.file === 'ExtremeMission.html' && !res.some(([f]) => f === 'Event.html')) {
    res.push(['Event.html', titles['Event.html'] || 'グランドミッション']);
  } else if (it.file === 'Priest.html') {
    res = [
      ['Priest.html', titles['Priest.html'] || 'プリースト'],
      ['ElementArcher.html', stubLabels.get('ElementArcher.html')?.label || 'エレメントアーチャー'],
    ];
  } else if (it.file === 'ShieldSage.html') {
    res = [
      ['ShieldSage.html', titles['ShieldSage.html'] || 'シールドセージ'],
      ['Alchemist.html', stubLabels.get('Alchemist.html')?.label || 'アルケミスト'],
    ];
  }
  return res;
};
// Each page's place for the theme's frame (src/theme/DocItem/Layout): the breadcrumb (section,
// menu entry) and its submenu, as the original's nav.breadcrumbs and nav.subnav drew them.
const frame = {};
const entry = (it, cat) => {
  const group = groupHeadedBy(it);
  const subnav = (group.length ? group : [[it.file, it.label]]).map(([f, label]) =>
    pageExists(f) ? { id: f.replace(/\.html$/, ''), label } : { page: f, label });
  const crumbLinks = [cat.items[0].file.replace(/\.html$/, ''), it.file.replace(/\.html$/, '')];
  for (const s of subnav) if (s.id && !frame[s.id]) frame[s.id] = { crumbs: [cat.label, it.label], crumbLinks, subnav };
  if (it.missing) {
    // A stub heading its submenu: the stub is the category's page.
    const stubId = it.file.replace(/\.html$/, '');
    const items = [];
    for (const s of subnav) {
      if (!s.id || s.id === stubId || placed.has(s.id + '.html')) continue;
      placed.add(s.id + '.html');
      items.push({ type: 'doc', id: s.id, label: s.label });
    }
    if (!items.length) return { type: 'doc', id: stubId, label: it.label };
    return { type: 'category', label: it.label, link: { type: 'doc', id: stubId }, collapsed: true, items };
  }
  const includeSelf = JOB_GROUPS.has(it.file);
  const g = includeSelf ? group : group.filter(([f]) => f !== it.file);
  const cls = it.platforms.length ? { className: it.platforms.join(' ') } : {};
  const id = it.file.replace(/\.html$/, '');
  if (!g.length) return { type: 'doc', id, label: it.label, ...cls };
  const items = [];
  for (const [f, label] of g) {
    if (!pageExists(f)) { note(report.missingPages, f, it.file + ' (submenu)'); continue; }
    if (f !== it.file && placed.has(f)) continue;
    placed.add(f);
    items.push({ type: 'doc', id: f.replace(/\.html$/, ''), label: f === it.file ? titles[f] || label : label });
  }
  if (!items.length) return { type: 'doc', id, label: it.label, ...cls };
  return { type: 'category', label: it.label, link: { type: 'doc', id }, collapsed: true, items, ...cls };
};

// The sidebar: the top page, then the menu's categories in its order.
const sidebar = [{ type: 'doc', id: 'index', label: 'トップ' }];
for (const c of menu) {
  sidebar.push({
    type: 'category',
    label: c.label,
    // The section 戦闘 heads a menu entry 戦闘: a key keeps their translations apart.
    key: `section-${c.label}`,
    collapsible: true,
    collapsed: true,
    ...(c.title ? { className: `section ${c.title}` } : {}),
    items: c.items.map((it) => entry(it, c)).filter(Boolean),
  });
}
// The pages that link a stub, archived pages only (the menu and submenus are its place instead).
const linkedFrom = (stub) => [...(report.missingPages.get(stub) || [])]
  .filter(archived).sort();
// A stub the menu does not hold goes after the first page (the top page last) that links it, at
// that page's level of the sidebar; one only the top page links goes under その他.
const insertAfter = (items, id, item) => {
  for (let i = 0; i < items.length; i++) {
    const x = items[i];
    if (x.id === id || x.link?.id === id) { items.splice(i + 1, 0, item); return true; }
    if (x.items && insertAfter(x.items, id, item)) return true;
  }
  return false;
};
const others = [];
for (const stub of [...STUBS].sort()) {
  if (placed.has(stub)) continue;
  placed.add(stub);
  const item = { type: 'doc', id: stub.replace(/\.html$/, ''), label: stubLabels.get(stub).label };
  const from = linkedFrom(stub).filter((f) => f !== 'index.html');
  if (!from.length || !insertAfter(sidebar, from[0].replace(/\.html$/, ''), item)) others.push(item);
}
report.notInMenu = pages.filter((f) => !placed.has(f));
if (report.notInMenu.length || others.length) {
  sidebar.push({ type: 'category', label: 'その他', key: 'section-その他', collapsed: true, items: [...report.notInMenu.map((f) => f.replace(/\.html$/, '')), ...others] });
}

// ---- the stubs ------------------------------------------------------------------------------
// Each stub: its title, a notice, a marked place for content found later (recovered/<id>.mdx,
// Capcom's text), and the pages that link it.
const STUB_TEXT = {
  ja: {
    notice: 'このページはWayback Machineに一度も保存されておらず、原文は失われています。',
    linked: 'このページへのリンク',
  },
  en: {
    notice: 'The Wayback Machine never captured this page: its original text is lost.',
    linked: 'Pages that link here',
  },
};
const optional = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() + '\n' : '');
for (const stub of [...STUBS].sort()) {
  const id = stub.replace(/\.html$/, '');
  for (const locale of ['ja', 'en']) {
    const t = STUB_TEXT[locale];
    CTX = locale === 'en' ? { page: id, missing: 0 } : null;
    const tr = (s) => (locale === 'en' ? translateLabel(s) : s);
    const title = tr(stubLabels.get(stub).label);
    const links = linkedFrom(stub).map((f) => `<li><Link to=${JSON.stringify(slugOf(f))}>${text(tr(titles[f]))}</Link></li>`);
    CTX = null;
    const body = [
      `<h2>${text(title)}</h2>`,
      `<div className="stub-notice"><p>${text(t.notice)}</p></div>`,
      `{/* The recovered original goes in recovered/${id}.mdx; npm run port places it here. */}`,
      `<div className="stub-recovered" data-page=${JSON.stringify(stub)}>`,
      optional(path.join(root, 'recovered', `${id}.${locale}.mdx`)) || optional(path.join(root, 'recovered', `${id}.mdx`)),
      '</div>',
      `<h3>${text(t.linked)}</h3>`,
      `<ul>${links.join('')}</ul>`,
    ].filter(Boolean).join('\n');
    writePage(locale === 'ja' ? docsDir : enDocsDir, id, stub, title, body, `A stub for archive/manual/${stub}, which the archive lacks,`);
  }
}

// ---- the pages' dates -----------------------------------------------------------------------
// The capture: the Wayback timestamp of the snapshot each archived page came from
// (archive/SOURCES.tsv). The manual's own dates: the top page's update history (更新履歴) names
// the pages each update changed, and which season's update it was.
const dates = {};
for (const line of fs.readFileSync(path.join(root, 'archive', 'SOURCES.tsv'), 'utf8').split(/\r?\n/).slice(1)) {
  const [file, , stamp, url] = line.split('\t');
  const m = /^manual\/([\w-]+)\.html$/.exec(file || '');
  if (!m || !archived(m[1] + '.html')) continue;
  dates[m[1]] = { captured: `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`, url };
}
const sourcesPagesMd = path.join(root, 'recovered', 'SOURCES-PAGES.md');
if (fs.existsSync(sourcesPagesMd)) {
  for (const line of fs.readFileSync(sourcesPagesMd, 'utf8').split(/\r?\n/)) {
    const pm = /^\|\s*`manual\/([\w-]+)\.html`\s*\|\s*[^|]+\((\d{8})\d*\)\s*\|/.exec(line);
    if (!pm || dates[pm[1]]) continue;
    const [, id, st] = pm;
    dates[id] = { captured: `${st.slice(0, 4)}-${st.slice(4, 6)}-${st.slice(6, 8)}`, source: 'Common Crawl' };
  }
}
{
  const doc = parse(fs.readFileSync(path.join(archive, 'index.html'), 'utf8'));
  const history = find(doc, (x) => x.tagName === 'h2' && textOf(x).includes('更新履歴'))?.parentNode;
  for (const tr of history ? [...walk(history)].filter((x) => x.tagName === 'tr') : []) {
    const th = find(tr, (x) => x.tagName === 'th');
    const d = /(\d{4})\.(\d{2})\.(\d{2})/.exec(th ? textOf(th) : '');
    if (!d) continue;
    const date = `${d[1]}-${d[2]}-${d[3]}`;
    const season = /シーズン([\d.]+)アップデート/.exec(textOf(tr))?.[1];
    if (season && !dates.index.asOf) dates.index.asOf = { season, date };
    for (const a of [...walk(tr)].filter((x) => x.tagName === 'a')) {
      const r = resolveLink(attr(a, 'href'), 'index.html');
      if (r.kind !== 'page') continue;
      const id = r.file.replace(/\.html$/, '');
      dates[id] ||= {};
      (dates[id].history ||= []).includes(date) || dates[id].history.push(date);
    }
  }
}

// ---- the English locale's labels, frame and search -----------------------------------------
const LABELS = new Map();
const labelEn = (ja) => {
  const src = ja.replace(/\s+/g, ' ').trim();
  LABELS.set(keyOf(src), src);
  return translateLabel(ja, '_labels');
};
const sidebarJson = {};
const walkSidebar = (items) => {
  for (const x of items) {
    if (typeof x === 'string') continue;
    const kind = x.type === 'category' ? 'category' : 'doc';
    if (x.label) sidebarJson[`sidebar.manual.${kind}.${x.key || x.label}`] = { message: labelEn(x.label) };
    if (x.items) walkSidebar(x.items);
  }
};
walkSidebar(sidebar);
const labelEnFrame = (ja) => {
  const pt = parsePlatformText(ja);
  return pt ? pt.map(([p, v]) => `${p}=${labelEn(v)}`).join('&') : labelEn(ja);
};
const frameEn = {};
for (const [id, f] of Object.entries(frame)) {
  frameEn[id] = { crumbs: f.crumbs.map(labelEn), crumbLinks: f.crumbLinks, subnav: f.subnav.map((s) => ({ ...s, label: labelEnFrame(s.label) })) };
}
fs.writeFileSync(path.join(i18nDir, 'docusaurus-plugin-content-docs', 'current.json'), JSON.stringify(sidebarJson, null, 2) + '\n');
// The new segments of each page, for the translator: i18n/en/source/<page>.tsv (key, Japanese).
const sourceDir = path.join(i18nDir, 'source');
fs.rmSync(sourceDir, { recursive: true, force: true });
fs.mkdirSync(sourceDir, { recursive: true });
const byPage = new Map();
for (const [key, { src, page }] of SEEN) {
  if (!byPage.has(page)) byPage.set(page, []);
  byPage.get(page).push(`${key}\t${src}${EN.has(key) ? '' : '\t(untranslated)'}`);
}
// Every label of the sidebar, breadcrumbs and submenus, whichever page first had its text.
byPage.set('_labels', [...LABELS].map(([key, src]) => `${key}\t${src}${EN.has(key) ? '' : '\t(untranslated)'}`));
for (const [page, lines] of byPage) fs.writeFileSync(path.join(sourceDir, page + '.tsv'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(sourceDir, '_missing.tsv'), [...new Set(MISSING_BY_PAGE)].join('\n') + '\n');
const unused = [...EN.keys()].filter((k) => !SEEN.has(k));

fs.writeFileSync(path.join(root, 'sidebars.generated.json'), JSON.stringify({ manual: sidebar }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'static', 'search-index.json'), JSON.stringify(search) + '\n');
fs.writeFileSync(path.join(root, 'static', 'search-index.en.json'), JSON.stringify(englishSearch) + '\n');
fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'data', 'frame.generated.json'), JSON.stringify(frame, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'src', 'data', 'frame.en.generated.json'), JSON.stringify(frameEn, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'src', 'data', 'dates.generated.json'), JSON.stringify(dates, null, 2) + '\n');

// The frame's images (the members site's backdrop and navigation, the manual's sidebar plate,
// header strip, icons and buttons), from the archive like the pages' own.
const FRAME_IMAGES = [
  'img/leftClm_head.jpg', 'img/parts/_parts_ui_manual_title@2x.png', 'img/parts/_parts_ui_manual_title_arrow.png',
  'img/icon_page.png', 'img/icon_pageopen.png', 'img/bg_main.jpg', 'img/bg_breadcrumbs.jpg',
  'img/header_title.png', 'img/footer_logo.gif', 'img/btn_next.png', 'img/btn_prev.png',
  '/common/img/bg/common.jpg', '/common/img/parts/_parts_ui_globalnavi_bg.png',
  '/common/img/parts/_parts_ui_globalnavi_bg2.png',
  '/common/img/parts/_parts_ui_globalnavi_border.png', '/common/img/parts/_parts_ui_globalnavi_pankuzu_arrow.png',
  '/common/img/parts/_parts_ui_breadcrumb_prev.png', '/common/img/parts/_parts_ui_breadcrumb_next.png',
  '/common/img/parts/_parts_ui_pageTop_m@2x.png',
  '/common/img/parts/_parts_ui_title@2x.png', '/common/img/icon/icon-sns2.png',
  '/common/img/parts/_parts_border.gif', '/common/img/parts/_deco_lightingHead2.jpg',
  '/common/img/parts/_parts_leftMenu_over.jpg', '/common/img/parts/_parts_form_select_dec.jpg',
  '/common/img/parts/_parts_form_radio_dec.jpg', '/common/img/parts/_parts_ui_btn.png',
  '/common/img/icon/icon-pad.png', '/common/img/icon/icon-keyboard.png', '/common/img/logo/logo_capcom.png',
  '/search/img/glass.jpg',
];
for (const f of FRAME_IMAGES) {
  const r = resolveImage(f);
  if (!r || r.missing) throw new Error(`frame image not in the archive: ${f}`);
  copyImage(r);
}
fs.copyFileSync(path.join(root, 'archive', 'favicon.ico'), path.join(root, 'static', 'favicon.ico'));

// ---- the no-JavaScript fallback: plain HTML, relative links, one stylesheet ----------------
// With CTX set (the English copy, static/nojs-en) each run of inline nodes is translated as on the
// English pages (translateRun with the HTML renderer), and so are the alt and title attributes.
const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HTML = { node: (n, page, override) => html(n, page, override), text: escHtml };
function htmlChildren(n, page) {
  const kids = n.childNodes || [];
  if (!CTX || CTX.raw || n.tagName === 'style' || n.tagName === 'svg') return kids.map((c) => html(c, page)).join('');
  return runsOf(kids).map((run) => (isInline(run[0]) ? translateRun(run, page, HTML) : html(run[0], page))).join('');
}
function html(n, page, override) {
  if (n.nodeName === '#text') return escHtml(n.value);
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (!tag) return htmlChildren(n, page);
  if (tag === 'script' || tag === 'noscript') return '';
  // The archive bundles desktop, phone and NetFront variants in the same page.
  // Omit unavailable QR artwork and instructions for the hosted search service.
  if (page === 'index.html') {
    if (hasClass(n, 'SET_pc_sp') || hasClass(n, 'SET_pc') || hasClass(n, 'SET_sp')) return '';
    if (hasClass(n, 'QR') || tag === 'style') return '';
    if (tag === 'div' && n.childNodes.some(c =>
      c.tagName === 'h4' && ['キーワード検索', 'デバイス選択'].includes(textOf(c)))) return '';
    if (tag === 'img' && attr(n, 'alt') === 'メニュー') {
      return `<a href="menu.html">${CTX ? 'Menu' : 'メニュー'}</a>`;
    }
  }
  const kids = override || (() => htmlChildren(n, page));
  const value = (a) => (CTX && TRANSLATED_ATTRS.has(a.name) && JA.test(a.value) ? translateLabel(a.value) : a.value);
  const at = (skip = []) => (n.attrs || []).filter((a) => !skip.includes(a.name) && !a.name.startsWith('on'))
    .map((a) => ` ${a.name}="${value(a).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join('');
  if (tag === 'a') {
    const r = resolveLink(attr(n, 'href'), page);
    if (r.kind === 'page' && !r.stub) {
      const [slug, frag] = r.to.split('#');
      const file = slug === '/' ? 'index.html' : slug.slice(1) + '.html';
      return `<a href="${file}${frag ? '#' + frag : ''}"${at(['href', 'target'])}>${kids()}</a>`;
    }
    if (r.kind === 'anchor') return `<a href="${r.to}"${at(['href', 'target'])}>${kids()}</a>`;
    return `<span${at(['href', 'target'])}>${kids()}</span>`;
  }
  if (tag === 'img') {
    const r = resolveImage(attr(n, 'src') || attr(n, 'data-src'));
    if (!r || r.missing) return `<span class="missing-img">[${value({ name: 'alt', value: attr(n, 'alt') || '' }).replace(/</g, '&lt;')}]</span>`;
    return `<img src="../img/${r.rel}"${at(['src', 'data-src', 'data-sp'])}>`;
  }
  if (tag === 'h2' && !override) {
    const pt = parsePlatformText(textOf(n));
    if (pt) {
      return `<h2${at()}>${pt.map(([plat, val]) => `<span class="FLT_${plat}">${escHtml(CTX ? translateLabel(val, CTX.page) : val)}</span>`).join(' / ')}</h2>`;
    }
  }
  if (VOID.has(tag)) return `<${tag}${at()}>`;
  return `<${tag}${at()}>${kids()}</${tag}>`;
}
// Two copies: static/nojs (the Japanese, as archived) and static/nojs-en (the English translation,
// written only when every page is translated; the English site's "Simple" link opens it).
const NOJS = {
  ja: { dir: nojsDir, lang: 'ja', manual: 'ドラゴンズドグマ オンライン プレイマニュアル', top: 'トップ', label: (s) => s, title: (f) => titles[f], note: '' },
  en: {
    dir: nojsEnDir, lang: 'en', manual: "Dragon's Dogma Online Play Manual", top: 'Top', label: labelEn,
    title: (f) => translateLabel(titles[f], f === 'index.html' ? 'index' : f.replace(/\.html$/, '')),
    note: '<p class="note">An English translation of the original Japanese play manual, which Capcom published for Dragon\'s Dogma Online; the <a href="../nojs/index.html">Japanese manual</a> is the original, and where the two differ it is right. Images keep their Japanese text. Game terms follow the DDON-translation community project (github.com/Sapphiratelaemara/DDON-translation).</p>',
  },
};
for (const locale of english.untranslated.length ? ['ja'] : ['ja', 'en']) {
  const t = NOJS[locale];
  const menuLabel = locale === 'ja' ? 'メニュー' : 'Menu';
  const bar = `<div class="top"><a href="menu.html">${menuLabel}</a> <a href="index.html">${t.top}</a></div>`;
  // Use the full sidebar so a missing parent page does not hide recovered children.
  const groups = sidebar.filter(c => c.items).map(c => {
    const items = new Map();
    for (const it of c.items) {
      for (const link of [it.link || it, ...(it.items || [])]) {
        const file = link.id + '.html';
        if (archived(file)) items.set(file, t.label(link.label || it.label));
      }
    }
    return { label: t.label(c.label), items };
  }).filter(c => c.items.size);
  const links = groups.map((c, i) => `<a href="#group${i}">${c.label} ▼</a>`).join('\n');
  const sections = groups.map((c, i) => `<h2 id="group${i}">${c.label}</h2>
${Array.from(c.items, ([file, label]) => `<a href="${file}">${escHtml(label)}</a>`).join('\n')}
<a href="#menu">▲ ${menuLabel}</a>`).join('\n');
  fs.writeFileSync(path.join(t.dir, 'menu.html'), `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
<html lang="${t.lang}"><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<title>${menuLabel}</title><link rel="stylesheet" href="manual.css"></head>
<body class="nav"><a id="menu" href="index.html">${t.top}</a>
${links}
${sections}
</body></html>
`);
  for (const file of pages) {
    CTX = locale === 'en' ? { page: file === 'index.html' ? 'index' : file.replace(/\.html$/, ''), missing: 0 } : null;
    const body = bodies[file].nodes.map((n) => html(n, file)).join('');
    const title = t.title(file);
    if (CTX?.missing) throw new Error(`nojs-en: ${file} has ${CTX.missing} untranslated segments`);
    CTX = null;
    const id = file === 'index.html' ? 'index' : file.replace(/\.html$/, '');
    const section = (locale === 'en' ? frameEn : frame)[id];
    const heading = section ? section.crumbs.join(' › ') : t.manual;
    const related = section?.subnav.filter(s => s.id && archived(s.id + '.html')) || [];
    const topics = related.length > 1 ? `<div class="topics">${related.map(s =>
      s.id === id ? `<strong>${escHtml(title)}</strong>` : `<a href="${s.id}.html">${escHtml(t.title(s.id + '.html'))}</a>`
    ).join(' · ')}</div>` : '';
    const d = dates[id];
    const hist = `https://web.archive.org/web/*/https://members.dd-on.jp/manual/${file === 'index.html' ? '' : file}`;
    const archLink = d?.url
      ? `<a href="${d.url}">${t.lang === 'ja' ? `Wayback Machine (${d.captured})` : `Wayback (${d.captured})`}</a> (<a href="${hist}">${t.lang === 'ja' ? '保存履歴' : 'all captures'}</a>)`
      : '';
    const page = `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
<html lang="${t.lang}">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<title>${title}${t.lang === "ja" ? "｜" : " | "}${t.manual}</title>
<link rel="stylesheet" href="manual.css">
</head>
<body bgcolor="#ffffff" text="#000000">
${bar}
<div class="heading">${escHtml(heading)}</div>
${topics}
${file === 'index.html' ? t.note : ''}<div class="contents">
${body}
</div>
${bar}
<p class="foot">${archLink}</p>
</body>
</html>
`;
    fs.writeFileSync(path.join(t.dir, file), page);
  }
}
// ---- the original content stylesheet, its images local --------------------------------------
// contents_pc.css styles `.contents …`: the pages keep that wrapper, so it applies unchanged but
// for its url()s, which point at static/img (Docusaurus) or ../img (the fallback). An image the
// archive lacks becomes `none`.
const css = fs.readFileSync(path.join(archive, 'css', 'contents_pc.css'), 'utf8');
const localCss = (prefix) => css.replace(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g, (_, u) => {
  const r = resolveImage(u.startsWith('../img/') ? 'img/' + u.slice('../img/'.length) : u);
  if (!r || r.missing) {
    note(report.missingImages, r?.missing || u, 'css/contents_pc.css');
    return 'none';
  }
  copyImage(r);
  return `url(${prefix}${r.rel})`;
});
fs.writeFileSync(path.join(root, 'src', 'css', 'contents.generated.css'),
  '/* Generated by tools/port.mjs from archive/manual/css/contents_pc.css. */\n' + localCss('/img/'));
for (const dir of fs.existsSync(path.join(nojsEnDir, 'index.html')) ? [nojsDir, nojsEnDir] : [nojsDir]) {
  fs.writeFileSync(path.join(dir, 'manual.css'),
    localCss('../img/') + '\n' + fs.readFileSync(path.join(root, 'tools', 'nojs.css'), 'utf8'));
}

// ---- the report ---------------------------------------------------------------------------
const lines = ['# What the port could not carry', '', 'Written by `npm run port` (tools/port.mjs); the archive never captured these. Every Wayback capture of each (members.dd-on.jp up to 2019-12-20, www.dd-on.jp and dd-on.jp up to 2020-11-30, all statuses) was checked on 2026-12-13: none holds the file, only redirects, errors or a later owner\'s pages.', ''];
const table = (title, map) => {
  lines.push(`## ${title} (${map.size})`, '', '| target | referenced by |', '| --- | --- |');
  for (const [k, v] of [...map].sort()) lines.push(`| \`${k}\` | ${[...v].sort().join(', ')} |`);
  lines.push('');
};
table('Missing images', report.missingImages);
lines.push('Each missing page below has a stub page at its original slug (its title, a notice, a marked place for recovered content, and the pages that link it): every link to it is a real link.', '');
table('Missing pages (stub pages)', report.missingPages);
table('External links (kept as text, no request)', report.external);
lines.push(`## Pages not in the original menu (${report.notInMenu.length})`, '', ...report.notInMenu.map((f) => `- ${f}`), '');
fs.writeFileSync(path.join(root, 'MISSING.md'), lines.join('\n'));
console.log(`english: ${english.pages.length} pages translated, ${english.untranslated.length} left: ${english.untranslated.join(", ")}; ${EN.size} segments translated, ${[...SEEN.keys()].filter((k) => !EN.has(k)).length} untranslated, ${unused.length} unused`);
console.log(`${STUBS.size} stubs, ${report.pages.length} pages, ${copied.size} images, ${report.missingImages.size} missing images, ${report.missingPages.size} missing pages, ${report.external.size} external links, ${report.notInMenu.length} pages not in the menu`);
