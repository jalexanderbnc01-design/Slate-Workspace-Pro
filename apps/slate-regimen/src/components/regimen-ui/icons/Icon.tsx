import React from 'react';
import { iconRegistry, type IconName } from './iconRegistry';
import type { IconSize } from './types';

interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: IconSize;
  label?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 16, label, className = '', ...rest }) => {
  const Glyph = iconRegistry[name];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const, focusable: false };
  return (
    <Glyph
      width={size}
      height={size}
      strokeWidth={1.75}
      className={['regimen-ui-icon', className].filter(Boolean).join(' ')}
      {...a11y}
      {...rest}
    />
  );
};
