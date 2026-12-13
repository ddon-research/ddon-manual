import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/** An image of the manual, from static/img (`src` relative to it). */
export function Img({ src, ...rest }) {
  return <img src={useBaseUrl(`/img/${src}`)} loading="lazy" {...rest} />;
}

/** An image the archive never captured: its alt text stands in its place (MISSING.md lists it). */
export function MissingImg({ src, alt, width, height, className, ...rest }) {
  return (
    <span {...rest} className={className ? `missing-img ${className}` : 'missing-img'} title={src} data-missing={src}>
      {alt ? `[${alt}]` : '[画像なし]'}
    </span>
  );
}
