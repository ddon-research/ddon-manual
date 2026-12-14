import React, { useState } from 'react';
import DefaultNavbarItem from '@theme-original/NavbarItem/DefaultNavbarItem';
import { PLATFORMS, usePlatform } from '@site/src/components/PlatformContext';

export default function ManualPlatformDropdown({ type: _type, ...props }) {
  const [open, setOpen] = useState(false);
  const { platform, setPlatform } = usePlatform();

  if (props.mobile) {
    return <DefaultNavbarItem {...props} />;
  }

  return (
    <div
      className={`navbar__item pm-gnavi-manual${open ? ' is-open' : ''}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <DefaultNavbarItem {...props} />
      <ul className="pm-gnavi-dropdown">
        {PLATFORMS.map(([value, label]) => (
          <li key={value} className={platform === value ? 'is-selected' : undefined}>
            <button
              type="button"
              onClick={() => {
                setPlatform(value);
                setOpen(false);
              }}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
