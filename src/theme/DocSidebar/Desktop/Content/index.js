// The original left menu's head (archive/manual/menu.html dl.start): the "Play Manual" plate
// and the keyword search, above the menu. The menu scrolls on its own (custom.css), and the
// current page's entry is scrolled into view on each page.
import React, { useEffect, useRef } from 'react';
import Content from '@theme-original/DocSidebar/Desktop/Content';
import SearchBox from '@site/src/components/SearchBox';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocation } from '@docusaurus/router';

// Scrolls the menu (not the page) so that its active entry shows, a third down from its top.
function revealActive(root) {
  const menu = root && root.querySelector(':scope > .pm-sidebar-scroll');
  if (!menu) return;
  const links = menu.querySelectorAll('.menu__link--active');
  const active = links[links.length - 1];
  if (!active) return;
  const top = active.getBoundingClientRect().top - menu.getBoundingClientRect().top + menu.scrollTop;
  const bottom = top + active.offsetHeight;
  if (top < menu.scrollTop || bottom > menu.scrollTop + menu.clientHeight) {
    menu.scrollTop = Math.max(0, top - menu.clientHeight / 3);
  }
}

export default function ContentWrapper(props) {
  const root = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    // After the menu's sections have expanded for this page.
    const frame = requestAnimationFrame(() => revealActive(root.current));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return (
    <div className="pm-sidebar" ref={root}>
      <div className="pm-sidebar-head">
        <img className="leftClm_head" src={useBaseUrl('/img/leftClm_head.jpg')} width="255" height="66" alt="Play Manual プレイマニュアル" />
        <div className="cat_head_border">
          <div className="inr" />
        </div>
        <div className="pm-search">
          <SearchBox />
        </div>
      </div>
      <div className="pm-sidebar-scroll">
        <Content {...props} />
        <div className="pm-sidebar-sns">
          <div className="pm-sns-head">
            <div className="title_sns">SNSやRSSでも運営情報を配信しています</div>
          </div>
          <ul>
            <li className="twitter">
              <a
                href="https://web.archive.org/web/*/https://twitter.com/DDO_official_JP"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DDON official Twitter (Wayback Machine)"
              >
                DDON official Twitter
              </a>
            </li>
            <li className="facebook">
              <a
                href="https://web.archive.org/web/*/https://www.facebook.com/ddo.capcom"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DDON official facebook (Wayback Machine)"
              >
                DDON official facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
