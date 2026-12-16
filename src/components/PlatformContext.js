import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';

export const PLATFORMS = [
  ['PS4', 'PlayStation®4'],
  ['PS3', 'PlayStation®3'],
  ['Windows', 'Windows®'],
];

export const DEVICES = [
  ['pad', 'パッド', '/img/common/img/icon/icon-pad.png'],
  ['keyboard', 'キーボード', '/img/common/img/icon/icon-keyboard.png'],
];

const PLATFORM_KEY = 'ddon-manual-platform';
const DEVICE_KEY = 'ddon-manual-device';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const PlatformContext = createContext({
  platform: 'Windows',
  setPlatform: () => {},
  device: 'pad',
  setDevice: () => {},
});

function readStored(key, fallback, valid) {
  try {
    const v = window.localStorage.getItem(key);
    return v && valid.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

export function PlatformProvider({ children }) {
  const [platform, setPlatformState] = useState('Windows');
  const [device, setDeviceState] = useState('pad');

  useIsomorphicLayoutEffect(() => {
    let p = null;
    try {
      const q = new URLSearchParams(window.location.search).get('platform');
      if (q && ['PS3', 'PS4', 'Windows'].includes(q)) {
        p = q;
        window.localStorage.setItem(PLATFORM_KEY, q);
      }
    } catch {}
    if (!p) p = readStored(PLATFORM_KEY, 'Windows', ['PS3', 'PS4', 'Windows']);
    const d = readStored(DEVICE_KEY, 'pad', ['pad', 'keyboard']);
    setPlatformState(p);
    setDeviceState(d);
    document.documentElement.setAttribute('data-platform', p);
    document.documentElement.setAttribute('data-device', d);
  }, []);

  const setPlatform = useCallback((next) => {
    setPlatformState(next);
    try {
      window.localStorage.setItem(PLATFORM_KEY, next);
    } catch {}
    document.documentElement.setAttribute('data-platform', next);
  }, []);

  const setDevice = useCallback((next) => {
    setDeviceState(next);
    try {
      window.localStorage.setItem(DEVICE_KEY, next);
    } catch {}
    document.documentElement.setAttribute('data-device', next);
  }, []);

  return (
    <PlatformContext.Provider value={{ platform, setPlatform, device, setDevice }}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  return useContext(PlatformContext);
}
