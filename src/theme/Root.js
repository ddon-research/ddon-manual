import React from 'react';
import { PlatformProvider } from '@site/src/components/PlatformContext';

export default function Root({ children }) {
  return <PlatformProvider>{children}</PlatformProvider>;
}
