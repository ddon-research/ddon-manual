// The original left menu's head (archive/manual/menu.html dl.start): the "Play Manual" plate
// and the keyword search, above the menu.
import React from 'react';
import Content from '@theme-original/DocSidebar/Desktop/Content';
import SearchBox from '@site/src/components/SearchBox';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function ContentWrapper(props) {
  return (
    <div className="pm-sidebar">
      <div className="pm-sidebar-head">
        <img className="leftClm_head" src={useBaseUrl('/img/leftClm_head.jpg')} width="255" height="66" alt="Play Manual プレイマニュアル" />
        <div className="cat_head_border">
          <div className="inr" />
        </div>
        <div className="pm-search">
          <SearchBox />
        </div>
      </div>
      <Content {...props} />
    </div>
  );
}
