// The members site's global navigation, then its breadcrumb row (common/css/parts.css): the
// manual, the page's section and menu entry, and the page (src/data/frame.generated.json).
import React from 'react';
import Navbar from '@theme-original/Navbar';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';
import { useLocale } from '@site/src/components/locale';

function CrumbLabel({ text }) {
  if (!/^PS3=.+&PS4=.+&Windows=.+$/.test(text || '')) return text;
  return text.split('&').map((p) => {
    const i = p.indexOf('=');
    const plat = p.slice(0, i);
    return <span key={plat} className={`FLT_${plat}`}>{p.slice(i + 1)}</span>;
  });
}

function Crumbs() {
  const base = useBaseUrl('/');
  const { pathname } = useLocation();
  const { frames, words } = useLocale();
  const id = pathname.startsWith(base) ? pathname.slice(base.length).replace(/\/$/, '') : '';
  const frame = frames[id];
  const page = frame?.subnav.find((e) => e.id === id);
  const trail = frame ? [frame.crumbs[0], frame.crumbs[1], page?.label].filter(Boolean) : [];
  return (
    <div className="pm-crumbs">
      <ol>
        <li>{trail.length ? <Link to="/">{words.manual}</Link> : <span>{words.manual}</span>}</li>
        {trail.map((t, i) => (
          <li key={i}>
            <span><CrumbLabel text={t} /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function NavbarWrapper(props) {
  return (
    <div className="pm-header-wrap">
      <Navbar {...props} />
      <Crumbs />
    </div>
  );
}
