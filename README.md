# ddon-manual

The play manual of Dragon's Dogma Online (ドラゴンズドグマ オンライン プレイマニュアル), kept for
preservation.

**Live Site:** [Japanese](https://ddon-research.github.io/ddon-manual/) · [English](https://ddon-research.github.io/ddon-manual/en/)

[![ddon-manual Preview](.github/preview.png)](https://ddon-research.github.io/ddon-manual/en/)

## The source: `archive/`

`archive/` holds the manual exactly as the Wayback Machine archive has it, unchanged:

- the archive: `D:/research/wiki-backups/dd-on-jp-wayback.7z`, folder
  `dd-on-jp-wayback/websites/members.dd-on.jp/reconstructed/`, fetched on 2022-03-25 with
  `wayback_machine_downloader -s -c 20 -t 20191128061715 members.dd-on.jp/*` (the archive's
  `readme.md`);
- `archive/manual/`: the folder `manual/` whole, once at <https://members.dd-on.jp/manual/>;
- `archive/common/`: the files of <https://members.dd-on.jp/common/> the manual's pages load,
  and the members site's frame around them (the backdrop, the global navigation, the left
  menu's borders and buttons), from the same archive's `reconstructed/common/`;
- `archive/search/`: the three images of <https://members.dd-on.jp/search/> the manual's
  stylesheet names;
- `archive/SOURCES.tsv`: each file's original URL and the newest Wayback capture the archive's
  index (`members-dd-on-files.json`) lists for it. The 29 files added on 2026-12-13 came from a
  check of every capture of each missing file (members.dd-on.jp up to 2019-12-20), each the
  newest good capture's raw `id_` copy, its SHA-1 equal to the index's digest. `index.html` is
  the capture of `manual/` (2019-10-23), which the downloader wrote over the 2015 capture of
  `manual/index.html`: its update history runs to 2019-05-09.

## The port: a Docusaurus site

Everything outside `archive/` is the port, made from the archive by `tools/port.mjs`:

- `docs/*.mdx`: one page per original page (64), the Japanese text exactly as archived
  (`tools/check-text.mjs` compares every built page's text with its archived page);
- `sidebars.generated.json`: the original left menu (`menu.html`) and each page's submenu, in
  their order;
- `static/img/`: the images the pages and the original content stylesheet use, local;
- `src/css/contents.generated.css`: the original `contents_pc.css`, its images local;
- `src/theme/` and `src/css/custom.css`: the original frame, from the archive's stylesheets
  and images: the members site's backdrop and global navigation with its breadcrumb row, the
  left menu (the Play Manual plate, the keyword search, the section titles, the book icons),
  and the content panel (the header bar with the switches, the parchment, the header strip,
  the page's breadcrumb and submenu, the PREV/NEXT buttons); `src/data/frame.generated.json`
  holds each page's breadcrumb and submenu, `static/search-index.json` the search's text;
- `src/components/`: the original jQuery interactions as React components: the platform
  (PS3/PS4/Windows, Windows® first as the original) and device (pad/keyboard) switches, kept
  in `localStorage`, and the left menu's keyword search over the pages' titles and text;
  without JavaScript every block shows;
- `static/nojs/`: a plain HTML copy of every page (relative links, one stylesheet, no script)
  for old embedded browsers such as the game's own; every page links it as "シンプル版";
  `static/nojs-en/` is its English translation, which the English pages link as "Simple";
- `MISSING.md`: what the archive never captured (images, pages) and the pages the menu lacks;
- stub pages (`docs/<page>.mdx` for each missing page): the page's title from the menu, the
  submenu or the link that names it, its place in the sidebar, a notice, a marked place for a
  recovered original (`recovered/<page>.mdx`, empty so far), and the pages that link it;
- each page's dates in its footer: the Wayback capture it came from (`archive/SOURCES.tsv`) and
  the dates the top page's update history names it on (`src/data/dates.generated.json`).

## The English translation: `i18n/en`

Japanese is the default locale and the original; English is a translation, switched in the
navigation bar. `tools/port.mjs` cuts each page into segments (a run of text and inline markup,
its elements as numbered tags: `<1>ジャンプ</1>ボタンを押す`), keyed by the text's SHA-1:

- `i18n/en/source/<page>.tsv`: each page's new segments (key, Japanese), written by the port;
- `i18n/en/text/*.tsv`: the translations (key, English with the same tags), written by hand;
- `i18n/en/glossary.tsv`: Japanese term, English term, source (the DDON-translation project's
  glossary or game text first, then the client docs), used throughout.

A page whose every segment is translated gets its English page under
`i18n/en/docusaurus-plugin-content-docs/current/`; the others show the Japanese page. Labels
(the sidebar, breadcrumbs, submenus, stub titles) are segments of `_labels`. Once every page
is translated, the port also writes the plain HTML copy in English (`static/nojs-en/`, with the
translation note on its top page); a page left untranslated keeps it unwritten.

```sh
npm ci
npm run port          # archive/ -> docs/, static/img, static/nojs, MISSING.md
npm run build         # build/ for GitHub Pages, then the two checks below
npm run build:server  # build-server/ with baseUrl /web/manual/ for the game server's download role
npm run start         # a local preview
```

`npm run build` fails when the built site names an absolute URL outside itself
(`tools/check-external.mjs`: no dd-on.jp, Capcom, Wayback or CDN request; fonts, scripts and
images are local) or when a page's text differs from the archive (`tools/check-text.mjs`).

## Related Archives & Sites

| Section | Original Domain | Repository | Live Site |
| :--- | :--- | :--- | :--- |
| **Official Site & Starting Guide** | `www.dd-on.jp/` | [`ddon-research/ddon-starting`](https://github.com/ddon-research/ddon-starting) | [JP](https://ddon-research.github.io/ddon-starting/) · [EN](https://ddon-research.github.io/ddon-starting/en/) |
| **Official Members Site** | `members.dd-on.jp/` | [`ddon-research/ddon-members`](https://github.com/ddon-research/ddon-members) | [JP](https://ddon-research.github.io/ddon-members/) · [EN](https://ddon-research.github.io/ddon-members/en/) |
| **Lestania News** | `members.dd-on.jp/lestanianews/` | [`ddon-research/ddon-news`](https://github.com/ddon-research/ddon-news) | [JP](https://ddon-research.github.io/ddon-news/) · [EN](https://ddon-research.github.io/ddon-news/en/) |
| **Play Manual** | `members.dd-on.jp/manual/` *(this repo)* | [`ddon-research/ddon-manual`](https://github.com/ddon-research/ddon-manual) | [JP](https://ddon-research.github.io/ddon-manual/) · [EN](https://ddon-research.github.io/ddon-manual/en/) |
| **Shop & Goods** | `members.dd-on.jp/shop/` | [`ddon-research/ddon-shop`](https://github.com/ddon-research/ddon-shop) | [JP](https://ddon-research.github.io/ddon-shop/) · [EN](https://ddon-research.github.io/ddon-shop/en/) |
| **Certified Net Cafe** | `netcafe.dd-on.jp/` | [`ddon-research/ddon-netcafe`](https://github.com/ddon-research/ddon-netcafe) | [JP](https://ddon-research.github.io/ddon-netcafe/) · [EN](https://ddon-research.github.io/ddon-netcafe/en/) |

## Deploy

GitHub Pages serves the site at <https://ddon-research.github.io/ddon-manual/> (baseUrl
`/ddon-manual/`). [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and
verifies `build/` (`npm run build`) and deploys it via GitHub Actions on every push to `main` or
manual workflow dispatch (Settings > Pages > Source "GitHub Actions").

## The game server

Run `npm run port` after changing the generator or compact CSS, then `npm run build:server`.
In the active server data directory, set these keys in the existing `entry.toml` section.

```toml
[web]
manual = "D:/ddon-manual/build-server"
manual_page = "nojs/index.html"
```

Keep the parent folder mounted so both languages can resolve `../img/`. For English
use `nojs-en/index.html`. The 480 × 500 client pane opens a script-free article with
Menu and Top links at both ends. The menu uses section anchors and includes the
recovered subtopics. Missing archive pages are omitted. Test Menu → Basics →
Starting the Game and follow the character creation link before returning to Top.

## Licence

The manual's text and images are Capcom's (© CAPCOM CO., LTD.), kept here for preservation. The
site's own code (everything outside `archive/`, and the port's components and scripts) is MIT
(`LICENSE`).
