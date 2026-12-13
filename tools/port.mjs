// Ports the archived manual (archive/manual) to Docusaurus: one MDX page per original page,
// the sidebar from the original left menu (menu.html), the images into static/img, and a
// no-JavaScript fallback (static/nojs) for old embedded browsers. Every text node is kept as the
// archive has it; only markup is translated to JSX. Run: npm run port.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archive = path.join(root, 'archive', 'manual');
const docsDir = path.join(root, 'docs');
const staticImg = path.join(root, 'static', 'img');
const nojsDir = path.join(root, 'static', 'nojs');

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
const pageExists = (name) => fs.existsSync(path.join(archive, name)) && !SKIP.has(name);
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
  return { kind: 'page', to: slugOf(p) + (frag ? '#' + frag : ''), file: p };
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
    if (a.name === 'style') out.push(`style=${styleObject(a.value)}`);
    // JSX reads no escapes in a quoted attribute: a value with a newline (the platform logos'
    // SVG paths), a quote or a backslash goes in as a JS string, or its path breaks there.
    else if (/[\n\r\t"\\]/.test(a.value)) out.push(`${name}={${JSON.stringify(a.value)}}`);
    else out.push(`${name}=${JSON.stringify(a.value)}`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}

function jsx(n, page) {
  if (n.nodeName === '#text') return NO_TEXT.has(n.parentNode?.tagName) && !n.value.trim() ? '' : text(n.value);
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (!tag) return (n.childNodes || []).map((c) => jsx(c, page)).join('');
  if (tag === 'script' || tag === 'noscript' || tag === 'form' && hasClass(n, 'search')) return '';
  const kids = () => (n.childNodes || []).map((c) => jsx(c, page)).join('');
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
  if (VOID.has(tag)) return `<${tag}${attrs(n)} />`;
  if (tag === 'table' && !(n.childNodes || []).some((c) => c.tagName === 'tbody' || c.tagName === 'thead')) {
    return `<table${attrs(n)}><tbody>${kids()}</tbody></table>`;
  }
  return `<${tag}${attrs(n)}>${kids()}</${tag}>`;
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

function titleOf(doc, nodes) {
  for (const n of nodes) {
    const h = find(n, (x) => x.tagName === 'h2');
    if (h) return textOf(h).replace(/\s+/g, ' ').trim();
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
        if (r.kind === 'page') items.push({ file: r.file, to: r.to, label, platforms });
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
fs.mkdirSync(docsDir, { recursive: true });
fs.mkdirSync(nojsDir, { recursive: true });

const menu = readMenu();
const order = [];
const seen = new Set();
for (const c of menu) for (const it of c.items) if (!seen.has(it.file)) { seen.add(it.file); order.push(it); }

const pages = fs.readdirSync(archive).filter((f) => f.endsWith('.html') && !SKIP.has(f)).sort();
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
  const raw = fs.readFileSync(path.join(archive, file), 'utf8');
  const doc = parse(raw);
  const nodes = contentNodes(doc);
  groups[file] = groupOf(doc, raw);
  const body = nodes.map((n) => jsx(n, file)).join('').replace(/\n{2,}/g, '\n').trim();
  const title = titleOf(doc, nodes);
  titles[file] = title;
  bodies[file] = { nodes, body };
  const id = file === 'index.html' ? 'index' : file.replace(/\.html$/, '');
  const front = [
    '---',
    `id: ${id}`,
    `title: ${JSON.stringify(title)}`,
    `slug: ${JSON.stringify(slugOf(file))}`,
    file === 'index.html' ? 'sidebar_label: "トップ"' : null,
    // The page's own h2 banner is its title, as in the original: no h1 above it.
    'hide_title: true',
    `custom_edit_url: null`,
    '---',
  ].filter(Boolean).join('\n');
  // The body goes on lines of its own: one JSX tree, so MDX reads no Markdown inside it. The
  // frame (header bar, breadcrumb, submenu, footer) is the theme's (src/theme/DocItem/Layout).
  const mdx = `${front}\n\n{/* Ported from archive/manual/${file} by tools/port.mjs: edit the port, not this file. */}\n\n<div className="contents">\n${body}\n</div>\n`;
  fs.writeFileSync(path.join(docsDir, id + '.mdx'), mdx);
  report.pages.push(file);
  search.push({ id: id === 'index' ? '' : id, title, text: nodes.map(textOf).join(' ').replace(/\s+/g, ' ').trim() });
}

// The sidebar: the top page, then the menu's categories in its order; a menu page with a
// submenu becomes a category of its own, its page the category's link.
const placed = new Set(['index.html', ...seen]);
// The submenu a menu entry heads: its page's own, or for a page the archive lacks, the submenu of
// the pages that name it first.
const groupHeadedBy = (it) => {
  if (!it.missing) return groups[it.file] || [];
  const page = pages.find((f) => groups[f]?.[0]?.[0] === it.file);
  return page ? groups[page] : [];
};
// Each page's place for the theme's frame (src/theme/DocItem/Layout): the breadcrumb (section,
// menu entry) and its submenu, as the original's nav.breadcrumbs and nav.subnav drew them.
const frame = {};
const entry = (it, cat) => {
  const group = groupHeadedBy(it);
  const subnav = (group.length ? group : [[it.file, it.label]]).map(([f, label]) =>
    pageExists(f) ? { id: f.replace(/\.html$/, ''), label } : { page: f, label });
  for (const s of subnav) if (s.id && !frame[s.id]) frame[s.id] = { crumbs: [cat.label, it.label], subnav };
  if (it.missing) {
    const items = [];
    for (const s of subnav) {
      if (!s.id || placed.has(s.id + '.html')) continue;
      placed.add(s.id + '.html');
      items.push({ type: 'doc', id: s.id, label: s.label });
    }
    return items.length ? { type: 'category', label: it.label, collapsed: true, items } : null;
  }
  const g = group.filter(([f]) => f !== it.file);
  const cls = it.platforms.length ? { className: it.platforms.join(' ') } : {};
  const id = it.file.replace(/\.html$/, '');
  if (!g.length) return { type: 'doc', id, label: it.label, ...cls };
  const items = [];
  for (const [f, label] of g) {
    if (!pageExists(f)) { note(report.missingPages, f, it.file + ' (submenu)'); continue; }
    if (placed.has(f)) continue;
    placed.add(f);
    items.push({ type: 'doc', id: f.replace(/\.html$/, ''), label });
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
    collapsible: true,
    collapsed: true,
    ...(c.title ? { className: `section ${c.title}` } : {}),
    items: c.items.map((it) => entry(it, c)).filter(Boolean),
  });
}
report.notInMenu = pages.filter((f) => !placed.has(f));
if (report.notInMenu.length) {
  sidebar.push({ type: 'category', label: 'その他', collapsed: true, items: report.notInMenu.map((f) => f.replace(/\.html$/, '')) });
}
fs.writeFileSync(path.join(root, 'sidebars.generated.json'), JSON.stringify({ manual: sidebar }, null, 2) + '\n');
fs.writeFileSync(path.join(root, 'static', 'search-index.json'), JSON.stringify(search) + '\n');
fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src', 'data', 'frame.generated.json'), JSON.stringify(frame, null, 2) + '\n');

// The frame's images (the members site's backdrop and navigation, the manual's sidebar plate,
// header strip, icons and buttons), from the archive like the pages' own.
const FRAME_IMAGES = [
  'img/leftClm_head.jpg', 'img/parts/_parts_ui_manual_title@2x.png', 'img/parts/_parts_ui_manual_title_arrow.png',
  'img/icon_page.png', 'img/icon_pageopen.png', 'img/bg_main.jpg', 'img/bg_breadcrumbs.jpg',
  'img/header_title.png', 'img/footer_logo.gif', 'img/btn_next.png', 'img/btn_prev.png',
  '/common/img/bg/common.jpg', '/common/img/parts/_parts_ui_globalnavi_bg.png',
  '/common/img/parts/_parts_ui_globalnavi_border.png', '/common/img/parts/_parts_ui_globalnavi_pankuzu_arrow.png',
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

// ---- the no-JavaScript fallback: plain HTML, relative links, one stylesheet ----------------
function html(n, page) {
  if (n.nodeName === '#text') return n.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (!tag) return (n.childNodes || []).map((c) => html(c, page)).join('');
  if (tag === 'script' || tag === 'noscript') return '';
  const kids = () => (n.childNodes || []).map((c) => html(c, page)).join('');
  const at = (skip = []) => (n.attrs || []).filter((a) => !skip.includes(a.name) && !a.name.startsWith('on'))
    .map((a) => ` ${a.name}="${a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join('');
  if (tag === 'a') {
    const r = resolveLink(attr(n, 'href'), page);
    if (r.kind === 'page') {
      const [slug, frag] = r.to.split('#');
      const file = slug === '/' ? 'index.html' : slug.slice(1) + '.html';
      return `<a href="${file}${frag ? '#' + frag : ''}"${at(['href', 'target'])}>${kids()}</a>`;
    }
    if (r.kind === 'anchor') return `<a href="${r.to}"${at(['href', 'target'])}>${kids()}</a>`;
    return `<span${at(['href', 'target'])}>${kids()}</span>`;
  }
  if (tag === 'img') {
    const r = resolveImage(attr(n, 'src') || attr(n, 'data-src'));
    if (!r || r.missing) return `<span class="missing-img">[${(attr(n, 'alt') || '').replace(/</g, '&lt;')}]</span>`;
    return `<img src="../img/${r.rel}"${at(['src', 'data-src', 'data-sp'])}>`;
  }
  if (VOID.has(tag)) return `<${tag}${at()}>`;
  return `<${tag}${at()}>${kids()}</${tag}>`;
}
const navList = ['<ul class="nav">', '<li><a href="index.html">トップ</a></li>'];
for (const c of menu) {
  navList.push(`<li>${c.label}<ul>`);
  for (const it of c.items) if (!it.missing) navList.push(`<li><a href="${it.file}">${it.label}</a></li>`);
  navList.push('</ul></li>');
}
navList.push('</ul>');
for (const file of pages) {
  const body = bodies[file].nodes.map((n) => html(n, file)).join('');
  const page = `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
<html lang="ja">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<title>${titles[file]}｜ドラゴンズドグマ オンライン プレイマニュアル</title>
<link rel="stylesheet" href="manual.css">
</head>
<body bgcolor="#ffffff" text="#000000"><table width="740" border="0" cellpadding="0" cellspacing="0"><tr><td>
<div class="top"><a href="index.html">ドラゴンズドグマ オンライン プレイマニュアル</a></div>
<div class="contents">
${body}
</div>
${file === 'index.html' ? navList.join('\n') : ''}
<p class="foot"><a href="index.html">トップ</a></p>
</td></tr></table></body>
</html>
`;
  fs.writeFileSync(path.join(nojsDir, file), page);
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
fs.writeFileSync(path.join(nojsDir, 'manual.css'),
  localCss('../img/') + '\n' + fs.readFileSync(path.join(root, 'tools', 'nojs.css'), 'utf8'));

// ---- the report ---------------------------------------------------------------------------
const lines = ['# What the port could not carry', '', 'Written by `npm run port` (tools/port.mjs); the archive never captured these. Every Wayback capture of each (members.dd-on.jp up to 2019-12-20, www.dd-on.jp and dd-on.jp up to 2020-11-30, all statuses) was checked on 2026-12-13: none holds the file, only redirects, errors or a later owner\'s pages.', ''];
const table = (title, map) => {
  lines.push(`## ${title} (${map.size})`, '', '| target | referenced by |', '| --- | --- |');
  for (const [k, v] of [...map].sort()) lines.push(`| \`${k}\` | ${[...v].sort().join(', ')} |`);
  lines.push('');
};
table('Missing images', report.missingImages);
table('Missing pages (links kept as text)', report.missingPages);
table('External links (kept as text, no request)', report.external);
lines.push(`## Pages not in the original menu (${report.notInMenu.length})`, '', ...report.notInMenu.map((f) => `- ${f}`), '');
fs.writeFileSync(path.join(root, 'MISSING.md'), lines.join('\n'));
console.log(`${report.pages.length} pages, ${copied.size} images, ${report.missingImages.size} missing images, ${report.missingPages.size} missing pages, ${report.external.size} external links, ${report.notInMenu.length} pages not in the menu`);
