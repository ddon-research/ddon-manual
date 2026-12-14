// The original manual's content panel (archive/manual/css/style_pc.css .main and
// manual.layout.css #manualController): the "Play Manual" header bar with the platform and
// device switches, then the parchment with the header strip, the breadcrumb, the page's
// submenu, the page, and the footer with the submenu's PREV/NEXT buttons.
import React from 'react';
import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import ContentVisibility from '@theme/ContentVisibility';
import DocItemContent from '@theme/DocItem/Content';
import PlatformSelect from '@site/src/components/PlatformSelect';
import dates from '@site/src/data/dates.generated.json';
import { useLocale } from '@site/src/components/locale';

// The page's dates: the Wayback capture it came from and the manual's own update history.
function PageDates({ id }) {
  const { locale, words } = useLocale();
  const d = dates[id];
  const archiveHistoryUrl = `https://web.archive.org/web/*/https://members.dd-on.jp/manual/${id === 'index' ? '' : id + '.html'}`;
  if (!d || !d.captured) {
    return (
      <p className="pm-dates">
        {words.stub}
        {locale === 'ja' ? '（' : ' ('}
        <a href={archiveHistoryUrl} target="_blank" rel="noopener noreferrer">
          {words.checkArchive}
        </a>
        {locale === 'ja' ? '）' : ')'}
        {d?.history && <><br />{words.history(d.history)}</>}
      </p>
    );
  }
  return (
    <p className="pm-dates">
      {words.capturedLabel}
      {d.url ? (
        <a href={d.url} target="_blank" rel="noopener noreferrer">
          {d.captured}
        </a>
      ) : (
        d.captured
      )}
      {locale === 'ja' ? '（' : ' ('}
      <a href={archiveHistoryUrl} target="_blank" rel="noopener noreferrer">
        {words.allCaptures}
      </a>
      {locale === 'ja' ? '）' : ')'}
      {d.asOf && <><br />{words.asOf(d.asOf.season, d.asOf.date)}</>}
      {d.history && <><br />{words.history(d.history)}</>}
    </p>
  );
}

function parsePlatformLabel(text) {
  if (!/^PS3=.+&PS4=.+&Windows=.+$/.test(text || '')) return null;
  return text.split('&').map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; });
}

function PlatformLabel({ text }) {
  const pt = parsePlatformLabel(text);
  if (!pt) return text;
  return pt.map(([plat, val]) => <span key={plat} className={`FLT_${plat}`}>{val}</span>);
}

function plainLabel(text) {
  const pt = parsePlatformLabel(text);
  return pt ? pt.find(([p]) => p === 'Windows')[1] : text;
}

function SubnavEntry({ entry, current }) {
  if (!entry.id) return <span className="missing-link" title={entry.page}><PlatformLabel text={entry.label} /></span>;
  if (current) return <Link to={`/${entry.id}`} aria-current="page"><PlatformLabel text={entry.label} /></Link>;
  return <Link to={`/${entry.id}`}><PlatformLabel text={entry.label} /></Link>;
}

export default function DocItemLayout({ children }) {
  const { metadata } = useDoc();
  const { frames, words, locale } = useLocale();
  const frame = frames[metadata.id];
  const at = frame ? frame.subnav.findIndex((e) => e.id === metadata.id) : -1;
  const prev = at > 0 ? frame.subnav[at - 1] : null;
  const next = frame && at >= 0 && at < frame.subnav.length - 1 ? frame.subnav[at + 1] : null;
  return (
    <div className="pm-panel">
      <div className="pm-panel-head">
        <p className="pm-panel-title">Play Manual{locale === 'ja' ? ' プレイマニュアル' : ''}</p>
        <PlatformSelect />
      </div>
      <div className="pm-main">
        <ContentVisibility metadata={metadata} />
        {frame && (
          <>
            <header className="pm-strip">
              <p>DRAGON'S DOGMA ONLINE {locale === 'ja' ? words.title : 'PLAY MANUAL'}</p>
            </header>
            <nav className="pm-breadcrumbs">
              <p>
                {frame.crumbs[0]} &gt; <span className="current">{frame.crumbs[1]}</span>
              </p>
            </nav>
            <nav className="pm-subnav">
              <ul>
                {frame.subnav.map((e) => (
                  <li key={e.id || e.page} className={e.id === metadata.id ? 'current' : undefined}>
                    <SubnavEntry entry={e} current={e.id === metadata.id} />
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}
        <article>
          <DocItemContent>{children}</DocItemContent>
        </article>
        <footer className="pm-footer">
          {prev?.id && <Link className="btn_prev" to={`/${prev.id}`} title={plainLabel(prev.label)}><span>PREV</span></Link>}
          {next?.id && <Link className="btn_next" to={`/${next.id}`} title={plainLabel(next.label)}><span>NEXT</span></Link>}
          <PageDates id={metadata.id} />
          <p>&copy;CAPCOM CO., LTD. ALL RIGHTS RESERVED.</p>
        </footer>
      </div>
    </div>
  );
}
