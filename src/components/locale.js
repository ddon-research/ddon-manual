// The frame's data and words in the page's locale: Japanese, the original, or English
// (tools/port.mjs writes the English frame from i18n/en/text).
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import framesJa from '@site/src/data/frame.generated.json';
import framesEn from '@site/src/data/frame.en.generated.json';

const WORDS = {
  ja: {
    manual: 'プレイマニュアル',
    title: 'ドラゴンズドグマ オンライン プレイマニュアル',
    captured: (d) => `Wayback Machine 保存日: ${d}`,
    capturedLabel: 'Wayback Machine 保存日: ',
    allCaptures: 'すべての保存履歴',
    checkArchive: 'Wayback Machine で確認',
    history: (ds) => `更新履歴の掲載日: ${ds.join('、')}`,
    asOf: (s, d) => `シーズン${s}アップデート（${d}）時点の内容`,
    stub: 'このページは保存されていません',
    noImage: '画像なし',
    close: '閉じる',
    keyword: 'キーワードを入力',
    search: '検 索',
    hits: (q, n) => `「${q}」 ${n} 件`,
    platform: 'プラットフォーム選択',
    device: 'デバイス選択',
    sidebar: 'Play Manual プレイマニュアル',
  },
  en: {
    manual: 'Play Manual',
    title: "Dragon's Dogma Online Play Manual",
    captured: (d) => `Captured on ${d}`,
    capturedLabel: 'Captured on ',
    allCaptures: 'all captures on Wayback Machine',
    checkArchive: 'check Wayback Machine',
    history: (ds) => `The manual's update history names this page on ${ds.join(', ')}`,
    asOf: (s, d) => `Describes the game as of the Season ${s} update (${d})`,
    stub: 'This page was never captured',
    noImage: 'no image',
    close: 'Close',
    keyword: 'Enter a keyword',
    search: 'Search',
    hits: (q, n) => `"${q}": ${n} found`,
    platform: 'Platform',
    device: 'Device',
    pad: 'Controller',
    keyboard: 'Keyboard',
    sidebar: 'Play Manual',
  },
};

export function useLocale() {
  const { i18n } = useDocusaurusContext();
  const locale = i18n.currentLocale === 'en' ? 'en' : 'ja';
  return { locale, frames: locale === 'en' ? framesEn : framesJa, words: WORDS[locale] };
}
