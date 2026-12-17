// Fails when the built site names an absolute URL outside itself: every page, script, style and
// image must be local, so no request leaves the site (no dd-on.jp, Capcom, Wayback or CDN).
// usage: node tools/check-external.mjs <build dir> [<site prefix>]
// The site prefix is the build's url + baseUrl (default the GitHub Pages site); the server's
// build (baseUrl /web/manual/) names it in its canonical and og:url metadata only.
//
// HTML attributes and CSS url()/@import are checked whole. Scripts are checked for URL literals,
// except the names that are identifiers and never fetched (XML namespaces, React's error-page
// text), listed in NOT_REQUESTS with their reason.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] || 'build';
const SITE = [process.argv[3] || 'https://ddon-research.github.io/ddon-manual'];
// The site's own origin, which Docusaurus keeps as its configured `url`.
const ORIGIN = 'https://ddon-research.github.io';
const NOT_REQUESTS = [
  // XML namespaces of SVG and XHTML in React DOM: identifiers, never fetched.
  /^https?:\/\/www\.w3\.org\//,
  // React's minified-error text names its error page; it is a message, not a request.
  /^https:\/\/react\.dev\/errors\//,
  /^https:\/\/reactjs\.org\/docs\/error-decoder\.html/,
  // Prism's plugin catalogue (bundled by the classic theme) describes a plugin with this
  // address as text; nothing fetches it.
  /^https:\/\/webplatform\.github\.io\/docs\/$/,
  // The manual's own text (PhotoMode.html) names the members site's address in a table cell:
  // text, not a link, kept as the archive has it.
  /^https:\/\/members\.dd-on\.jp\/$/,
  // Code of Docusaurus's theme for features this site turns off (breadcrumbs' structured data,
  // the base-URL banner): bundled, never rendered; the HTML check shows no page carries them.
  /^https:\/\/schema\.org$/,
  // The English top page credits the DDON-translation project, whose game terms it uses: a link
  // the reader may follow, never fetched by the page (src/components/TranslationNote.js).
  /^https:\/\/github\.com\/Sapphiratelaemara\/DDON-translation$/,
  // Each page's footer links to its Wayback Machine capture and capture history: links the
  // reader may follow, never fetched by the page (src/theme/DocItem/Layout/index.js).
  /^https:\/\/web\.archive\.org\/web\/(?:\d{14}|\*)\/https?:\/\/members\.dd-on\.jp(?::80)?\/manual\/(?:[\w-]+\.html)?$/,
  // The left menu's SNS banners link to Wayback Machine archives of the official accounts.
  /^https:\/\/web\.archive\.org\/web\/\*\/https:\/\/(?:twitter\.com\/DDO_official_JP|www\.facebook\.com\/ddo\.capcom)$/,
  /^https:\/\/ddon-research\.github\.io\/ddon-(?:news|members|shop|starting|netcafe|media)(?:\/|$)/,
  /^https:\/\/docusaurus\.io\/docs\/docusaurus\.config\.js\/#baseUrl$/,
];

const URL_IN_HTML = /(?:href|src|srcset|action|content|poster|data)\s*=\s*["']([^"']*)["']/gi;
const URL_IN_CSS = /url\(\s*["']?([^"')]+)["']?\s*\)|@import\s+["']([^"']+)["']/gi;
const URL_LITERAL = /["'`]((?:https?:)?\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^"'`\s]*)["'`]/g;

const absolute = (u) => /^(?:https?:)?\/\//i.test(u.trim());
const inSite = (u) => u === ORIGIN || SITE.some((s) => u === s || u.startsWith(s + '/'));
const allowed = (u) => inSite(u) || NOT_REQUESTS.some((r) => r.test(u));

const found = [];
function check(file, url) {
  for (const part of url.split(',')) {
    const u = part.trim().split(/\s+/)[0];
    if (u && absolute(u) && !allowed(u)) found.push(`${path.relative(dir, file)}: ${u}`);
  }
}

function scan(p) {
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    const f = path.join(p, e.name);
    if (e.isDirectory()) scan(f);
    else if (/\.html?$/i.test(e.name)) {
      const t = fs.readFileSync(f, 'utf8');
      for (const m of t.matchAll(URL_IN_HTML)) check(f, m[1]);
      for (const m of t.matchAll(URL_IN_CSS)) check(f, m[1] || m[2]);
      // Inline scripts of the page.
      for (const s of t.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) for (const m of s[1].matchAll(URL_LITERAL)) check(f, m[1]);
    } else if (/\.css$/i.test(e.name)) {
      for (const m of fs.readFileSync(f, 'utf8').matchAll(URL_IN_CSS)) check(f, m[1] || m[2]);
    } else if (/\.(m?js|json|xml|txt)$/i.test(e.name)) {
      for (const m of fs.readFileSync(f, 'utf8').matchAll(URL_LITERAL)) check(f, m[1]);
    }
  }
}

if (!fs.existsSync(dir)) {
  console.error(`check-external: ${dir} does not exist: build the site first (npm run build)`);
  process.exit(2);
}
scan(dir);
if (found.length) {
  console.error(`check-external: ${found.length} absolute URL(s) outside the site; make each local or drop it:`);
  for (const f of [...new Set(found)].sort()) console.error('  ' + f);
  process.exit(1);
}
console.log(`check-external: ok (${dir}: no absolute URL outside ${SITE.join(', ')})`);
