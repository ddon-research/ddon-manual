// The components the ported pages use, without an import in each page.
import MDXComponents from '@theme-original/MDXComponents';
import Link from '@docusaurus/Link';
import { Img, MissingImg } from '@site/src/components/Img';
import MissingLink from '@site/src/components/MissingLink';
import TranslationNote from '@site/src/components/TranslationNote';

export default {
  ...MDXComponents,
  Link,
  Img,
  MissingImg,
  MissingLink,
  TranslationNote,
};
