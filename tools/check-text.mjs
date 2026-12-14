// Checks that every built page carries its archived page's text exactly (whitespace collapsed):
// the port changes markup, never the manual's words.
// usage: node tools/check-text.mjs <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const archive = path.join(root, 'archive', 'manual');
const build = path.resolve(process.argv[2] || path.join(root, 'build'));

const attr = (n, name) => n.attrs?.find((a) => a.name === name)?.value;
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
function* walk(n) {
  yield n;
  for (const c of n.childNodes || []) yield* walk(c);
  if (n.content) yield* walk(n.content);
}
const find = (n, pred) => { for (const x of walk(n)) if (pred(x)) return x; return null; };
function text(nodes) {
  let out = '';
  const visit = (n) => {
    if (n.nodeName === '#text') out += n.value;
    if (n.tagName === 'script' || n.tagName === 'style' || n.nodeName === '#comment') return;
    if (n.tagName === 'span' && hasClass(n, 'missing-img')) return;
    if (n.tagName === 'h2') {
      let raw = '';
      const collect = (x) => {
        if (x.nodeName === '#text') raw += x.value;
        for (const c of x.childNodes || []) collect(c);
      };
      collect(n);
      const t = raw.replace(/\s+/g, ' ').trim();
      if (/^PS3=.+&PS4=.+&Windows=.+$/.test(t)) {
        out += t.split('&').map((p) => p.slice(p.indexOf('=') + 1)).join('');
        return;
      }
    }
    for (const c of n.childNodes || []) visit(c);
  };
  nodes.forEach(visit);
  return out.replace(/\s+/g, '');
}
function archived(doc) {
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
  const c = find(doc, (x) => x.tagName === 'div' && hasClass(x, 'contents'));
  return (c?.childNodes || []).filter((x) => !(x.tagName === 'nav' && hasClass(x, 'subnav_sp')));
}

let bad = 0;
let pages = 0;
for (const f of fs.readdirSync(archive).filter((f) => f.endsWith('.html') && f !== 'menu.html')) {
  const built = path.join(build, f);
  if (!fs.existsSync(built)) { console.error(`check-text: ${f}: no built page`); bad++; continue; }
  const want = text(archived(parse(fs.readFileSync(path.join(archive, f), 'utf8'))));
  const art = find(parse(fs.readFileSync(built, 'utf8')), (x) => x.tagName === 'div' && attr(x, 'class') === 'contents');
  const got = art ? text([art]) : '';
  pages++;
  if (want !== got) {
    let i = 0;
    while (i < want.length && want[i] === got[i]) i++;
    console.error(`check-text: ${f}: text differs at ${i}: archive …${want.slice(i, i + 40)}… built …${got.slice(i, i + 40)}…`);
    bad++;
  }
}
if (bad) process.exit(1);
console.log(`check-text: ok (${pages} pages carry their archived text)`);
