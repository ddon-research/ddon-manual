// @ts-check
// The manual's Docusaurus site. GitHub Pages serves it at
// https://ddon-research.github.io/ddon-manual/ ; the server's download role serves the
// `build-server` build (DDON_MANUAL_BASE_URL=/web/manual/) from a local folder.
import { themes as prismThemes } from 'prism-react-renderer';

const baseUrl = process.env.DDON_MANUAL_BASE_URL || '/ddon-manual/';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'ドラゴンズドグマ オンライン プレイマニュアル',
  tagline: "Dragon's Dogma Online play manual (preserved)",
  favicon: 'img/apple-touch-icon.png',
  url: 'https://ddon-research.github.io',
  baseUrl,
  organizationName: 'ddon-research',
  projectName: 'ddon-manual',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  // The banner's inline script names docusaurus.io; the base URL is set per build instead.
  baseUrlIssueBanner: false,
  onBrokenAnchors: 'warn',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  // Japanese now; an English locale is room left for later (i18n/en).
  i18n: { defaultLocale: 'ja', locales: ['ja'] },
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
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { defaultMode: 'light', disableSwitch: true, respectPrefersColorScheme: false },
      navbar: {
        title: 'DDON プレイマニュアル',
        items: [{ type: 'html', position: 'right', value: '<a href="nojs/index.html" target="_self">シンプル版</a>' }],
      },
      footer: {
        style: 'dark',
        copyright:
          '©CAPCOM CO., LTD. ALL RIGHTS RESERVED. The manual is Capcom\'s, kept for preservation; the site\'s code is MIT.',
      },
      prism: { theme: prismThemes.github },
    }),
};

export default config;
