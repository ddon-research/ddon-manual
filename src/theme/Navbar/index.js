// The members site's global navigation, then its breadcrumb row (common/css/parts.css): the
// manual, the page's section and menu entry, and the page (src/data/frame.generated.json).
import React, { useEffect } from 'react';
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
  const trail = [];
  if (frame) {
    trail.push({ text: frame.crumbs[0], id: frame.crumbLinks?.[0] });
    trail.push({ text: frame.crumbs[1], id: frame.crumbLinks?.[1] });
    if (page?.label && page.label !== frame.crumbs[1]) trail.push({ text: page.label });
  }
  return (
    <div className="pm-crumbs">
      <ol>
        <li>{trail.length ? <Link to="/">{words.manual}</Link> : <span>{words.manual}</span>}</li>
        {trail.map((t, i) => {
          const isLast = i === trail.length - 1;
          return (
            <li key={i}>
              {!isLast && t.id ? (
                <Link to={`/${t.id}`}>
                  <CrumbLabel text={t.text} />
                </Link>
              ) : (
                <span>
                  <CrumbLabel text={t.text} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function NavbarWrapper(props) {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target?.closest?.('.navbar a[lang]');
      if (!a) return;
      const lang = a.getAttribute('lang');
      if (lang === 'ja' || lang === 'en') {
        try { localStorage.setItem('ddon-locale', lang); localStorage.setItem('ddon-manual-locale', lang); } catch {}
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <div className="pm-header-wrap">
      <Navbar {...props} />
      <Crumbs />
    </div>
  );
}
