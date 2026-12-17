// @ts-check
// The manual's Docusaurus site. GitHub Pages serves it at
// https://ddon-research.github.io/ddon-manual/ ; the server's download role serves the
// `build-server` build (DDON_MANUAL_BASE_URL=/web/manual/) from a local folder.
import { themes as prismThemes } from 'prism-react-renderer';

const baseUrl = process.env.DDON_MANUAL_BASE_URL || '/ddon-manual/';
// Docusaurus builds each locale in turn and names it here; the frame's words follow it.
const english = process.env.DOCUSAURUS_CURRENT_LOCALE === 'en';
const membersHref = 'https://ddon-research.github.io/ddon-members/' + (english ? 'en/' : '');
const newsHref = 'https://ddon-research.github.io/ddon-news/' + (english ? 'en/' : '');
const shopHref = (baseUrl === '/web/manual/' ? '/web/shop/' : 'https://ddon-research.github.io/ddon-shop/') + (english ? 'en/' : '');
const startingHref = 'https://ddon-research.github.io/ddon-starting/' + (english ? 'en/' : '');
const mediaHref = 'https://ddon-research.github.io/ddon-media/?lang=' + (english ? 'en' : 'ja');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: english ? "Dragon's Dogma Online Play Manual" : 'ドラゴンズドグマ オンライン プレイマニュアル',
  tagline: "Dragon's Dogma Online play manual (preserved)",
  favicon: 'favicon.ico',
  url: 'https://ddon-research.github.io',
  baseUrl,
  organizationName: 'ddon-research',
  projectName: 'ddon-manual',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  // The banner's inline script names docusaurus.io; the base URL is set per build instead.
  baseUrlIssueBanner: false,
  onBrokenAnchors: 'warn',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  // Japanese, the original, and an English translation (i18n/en, written by tools/port.mjs
  // from i18n/en/text); the language switch is the navbar's locale dropdown.
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    localeConfigs: { ja: { label: '日本語', htmlLang: 'ja' }, en: { label: 'English', htmlLang: 'en' } },
  },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          editUrl: undefined,
          showLastUpdateTime: false,
          // Breadcrumbs add schema.org structured data; the sidebar shows the place instead.
          breadcrumbs: false,
        },
        blog: false,
        theme: { customCss: ['./src/css/custom.css', './src/css/contents.generated.css'] },
        sitemap: false,
      }),
    ],
  ],
  headTags: [
    {
      tagName: 'script',
      attributes: { type: 'text/javascript' },
      innerHTML:
        "(function(){try{var d=document.documentElement,m=/[?&]platform=(PS3|PS4|Windows)(?:&|$)/.exec(location.search),p=m?m[1]:localStorage.getItem('ddon-manual-platform'),v=localStorage.getItem('ddon-manual-device');if(m)try{localStorage.setItem('ddon-manual-platform',m[1]);}catch(e){}d.setAttribute('data-platform',(p==='PS3'||p==='PS4'||p==='Windows')?p:'Windows');d.setAttribute('data-device',(v==='pad'||v==='keyboard')?v:'pad');}catch(e){}})();",
    },
    ...(!english
      ? [
          {
            tagName: 'script',
            attributes: { type: 'text/javascript' },
            innerHTML:
              "(function(){try{var p=localStorage.getItem('ddon-locale');if(p==='ja')return;if(p!=='en'){var l=(navigator.languages&&navigator.languages[0])||navigator.language||'';if(/^ja\\b/i.test(l))return;}var b=" +
              JSON.stringify(baseUrl) +
              ",q=location.pathname;if(q===b.slice(0,-1))q=b;if(q.indexOf(b)!==0)return;var r=q.slice(b.length);if(r==='en'||r.indexOf('en/')===0||r==='nojs'||r.indexOf('nojs/')===0||r==='nojs-en'||r.indexOf('nojs-en/')===0)return;location.replace(b+'en/'+r+location.search+location.hash);}catch(e){}})();",
          },
        ]
      : []),
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { defaultMode: 'light', disableSwitch: true, respectPrefersColorScheme: false },
      // The members site's global navigation (common/css/parts.css): its tabs as plain labels,
      // the manual's own the one link; src/theme/Navbar adds the breadcrumb row under it.
      navbar: {
        items: [
          { type: 'custom-membersDropdown', href: membersHref, label: english ? 'Members Site' : 'メンバーサイト', position: 'left', className: 'gnavi-tab' },
          { type: 'custom-newsDropdown', href: newsHref, label: english ? 'Lestania News' : 'レスタニアニュース', position: 'left', className: 'gnavi-tab' },
          { type: 'custom-manualPlatformDropdown', to: '/', label: english ? 'Play Manual' : 'プレイマニュアル', position: 'left', className: 'gnavi-tab gnavi-current', activeBaseRegex: '.*' },
          { type: 'custom-shopDropdown', href: shopHref, label: english ? 'Shop & Goods' : 'ショップ＆グッズ', position: 'left', className: 'gnavi-tab' },
          { type: 'custom-startingDropdown', href: startingHref, label: english ? 'Starting Guide' : 'ゲームの始め方', position: 'left', className: 'gnavi-tab' },
          { href: mediaHref, label: english ? 'Media' : 'メディア', position: 'left', className: 'gnavi-tab' },
          { type: 'localeDropdown', position: 'right', className: 'gnavi-tab gnavi-simple' },
          { type: 'html', position: 'right', value: '<a class="gnavi-tab gnavi-simple" href="' + (english ? 'nojs-en' : 'nojs') + '/index.html" target="_self">' + (english ? 'Simple' : 'シンプル版') + '</a>' },
        ],
      },
      prism: { theme: prismThemes.github },
    }),
};

export default config;
