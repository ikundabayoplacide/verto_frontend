import { useState } from 'react';
import { CAPABILITY_ICONS, defaultIcon } from '../../data/capabilities';
import type { Capability } from '../../data/capabilities';

export function CapabilityIcon({ capability }: { capability: Capability }) {
  const [failedLogo, setFailedLogo] = useState('');
  const { Icon } = CAPABILITY_ICONS.find((item) => item.value === (capability.icon || defaultIcon(capability.label))) ?? CAPABILITY_ICONS[0];
  return (
    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-accent-600">
      {capability.logo && capability.logo !== failedLogo
        ? <img src={capability.logo} alt="" className="h-full w-full object-cover" onError={() => setFailedLogo(capability.logo!)} />
        : <Icon size={21} />}
    </span>
  );
}
