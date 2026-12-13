import React from 'react';

/** A link to a page the archive never captured: its text stays, without a link (MISSING.md lists it). */
export default function MissingLink({ page, children }) {
  return (
    <span className="missing-link" title={page}>
      {children}
    </span>
  );
}
