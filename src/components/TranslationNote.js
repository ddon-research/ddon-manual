import React from 'react';
import { useAlternatePageUtils } from '@docusaurus/theme-common/internal';

/** The English top page's note: a translation of the Japanese original, and whose terms it uses. */
export default function TranslationNote() {
  const alternate = useAlternatePageUtils();
  const ja = alternate.createUrl({ locale: 'ja', fullyQualified: false });
  return (
    <div className="translation-note">
      <p>
        This is an English translation of the original Japanese play manual, which Capcom published for
        Dragon&apos;s Dogma Online. The <a href={ja} target="_self">Japanese manual</a> is the original; where
        the two differ, it is right. Images keep their Japanese text.
      </p>
      <p>
        Game terms follow the{' '}
        <a href="https://github.com/Sapphiratelaemara/DDON-translation">DDON-translation</a> community
        project&apos;s glossary and its English game text.
      </p>
    </div>
  );
}
