import React, { useEffect, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocale } from '@site/src/components/locale';

// The original manual's platform and device switches (manual.js `platformFilter`, the
// `controller_select` radio, manual.layout.css #manualController): the choice is kept in
// localStorage and set on <html> as data-platform / data-device; src/css/custom.css hides the
// FLT_* blocks of the other platforms or device. The original showed Windows® and the pad
// first; without JavaScript every block shows.
const PLATFORMS = [
  ['PS3', 'PlayStation®3'],
  ['PS4', 'PlayStation®4'],
  ['Windows', 'Windows®'],
];
const DEVICES = [
  ['pad', 'パッド', '/img/common/img/icon/icon-pad.png'],
  ['keyboard', 'キーボード', '/img/common/img/icon/icon-keyboard.png'],
];

function useStored(key, fallback) {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    setValue(window.localStorage.getItem(key) || fallback);
  }, [key, fallback]);
  useEffect(() => {
    window.localStorage.setItem(key, value);
    document.documentElement.setAttribute(`data-${key.replace('ddon-manual-', '')}`, value);
  }, [key, value]);
  return [value, setValue];
}

export default function PlatformSelect() {
  const { words } = useLocale();
  const [platform, setPlatform] = useStored('ddon-manual-platform', 'Windows');
  const [device, setDevice] = useStored('ddon-manual-device', 'pad');
  const icons = { pad: useBaseUrl(DEVICES[0][2]), keyboard: useBaseUrl(DEVICES[1][2]) };
  const platformLabel = PLATFORMS.find(([v]) => v === platform)?.[1] || platform;
  return (
    <div className="platform-select">
      <label className="select-platform">
        <span>{words.platform}</span>
        <span className="select-wrap">
          <span className="select-label">{platformLabel}</span>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
            {PLATFORMS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </span>
      </label>
      <div className="select-device">
        <span>{words.device}</span>
        <ul className={device === 'keyboard' ? 'device-toggle right' : 'device-toggle left'}>
          {DEVICES.map(([v, l]) => (
            <li key={v}>
              <button type="button" aria-pressed={device === v} title={words[v] || l} onClick={() => setDevice(v)}>
                <img src={icons[v]} alt={words[v] || l} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
