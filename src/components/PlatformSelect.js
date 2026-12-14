import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useLocale } from '@site/src/components/locale';
import { DEVICES, PLATFORMS, usePlatform } from '@site/src/components/PlatformContext';

// The original manual's platform and device switches (manual.js `platformFilter`, the
// `controller_select` radio, manual.layout.css #manualController): state lives in PlatformContext
// at the root so route transitions never reset or flash.
export default function PlatformSelect() {
  const { words } = useLocale();
  const { platform, setPlatform, device, setDevice } = usePlatform();
  const icons = { pad: useBaseUrl(DEVICES[0][2]), keyboard: useBaseUrl(DEVICES[1][2]) };
  return (
    <div className="platform-select">
      <label className="select-platform">
        <span>{words.platform}</span>
        <span className="select-wrap">
          <span className="select-label">
            {PLATFORMS.map(([v, l]) => (
              <span key={v} className={`FLT_${v}`}>
                {l}
              </span>
            ))}
          </span>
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
