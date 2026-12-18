import { useState } from 'react';
import { CAPABILITY_ICONS, defaultIcon } from '../../data/capabilities';
import type { Capability } from '../../data/capabilities';

export interface CapabilityIconProps {
  capability: Capability;
  variant?: 'badge' | 'detail';
}

function CapabilityGraphic({ capability, variant }: CapabilityIconProps & { variant: 'badge' | 'detail' }) {
  const [failedLogo, setFailedLogo] = useState('');
  const { Icon } = CAPABILITY_ICONS.find((item) => item.value === (capability.icon || defaultIcon(capability.label))) ?? CAPABILITY_ICONS[0];
  const diamondStyle = variant === 'detail' ? { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' } : undefined;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden text-accent-600 ${variant === 'detail' ? 'h-20 w-20 bg-accent-50' : 'h-10 w-10 rounded-full bg-white'}`}
      style={diamondStyle}
    >
      {capability.logo && capability.logo !== failedLogo
        ? <img src={capability.logo} alt="" className="h-full w-full object-cover" onError={() => setFailedLogo(capability.logo!)} />
        : <Icon size={variant === 'detail' ? 36 : 21} />}
    </span>
  );
}

export function CapabilityIcon({ capability, variant = 'badge' }: CapabilityIconProps) {
  return <CapabilityGraphic capability={capability} variant={variant} />;
}

export function CapabilityLogo({ capability }: CapabilityIconProps) {
  return <CapabilityGraphic capability={capability} variant="detail" />;
}
