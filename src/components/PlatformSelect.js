import React, { useEffect, useState } from 'react';

// The original manual's platform and device switches (manual.js `platformFilter`, the
// `controller_select` radio): the choice is kept in localStorage and set on <html> as
// data-platform / data-device; src/css/custom.css hides the FLT_* blocks of the other
// platforms or device. With no choice, and with no JavaScript, every block shows.
const PLATFORMS = [
  ['', 'すべて'],
  ['PS3', 'PlayStation®3'],
  ['PS4', 'PlayStation®4'],
  ['Windows', 'Windows®'],
];
const DEVICES = [
  ['', 'すべて'],
  ['pad', 'パッド'],
  ['keyboard', 'キーボード'],
];

function useStored(key) {
  const [value, setValue] = useState('');
  useEffect(() => {
    setValue(window.localStorage.getItem(key) || '');
  }, [key]);
  useEffect(() => {
    const attr = `data-${key.replace('ddon-manual-', '')}`;
    if (value) {
      window.localStorage.setItem(key, value);
      document.documentElement.setAttribute(attr, value);
    } else {
      window.localStorage.removeItem(key);
      document.documentElement.removeAttribute(attr);
    }
  }, [key, value]);
  return [value, setValue];
}

export default function PlatformSelect() {
  const [platform, setPlatform] = useStored('ddon-manual-platform');
  const [device, setDevice] = useStored('ddon-manual-device');
  return (
    <div className="platform-select">
      <label>
        プラットフォーム選択{' '}
        <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
          {PLATFORMS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <span className="device-select">
        デバイス選択{' '}
        {DEVICES.map(([v, l]) => (
          <button key={v} type="button" className={device === v ? 'active' : ''} onClick={() => setDevice(v)}>
            {l}
          </button>
        ))}
      </span>
    </div>
  );
}
