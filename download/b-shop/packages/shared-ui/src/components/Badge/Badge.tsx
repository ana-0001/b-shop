import React from 'react';
import clsx from 'clsx';

// ============================================================
// Badge Component — BUI
// ============================================================

export interface BadgeProps {
  variant?: 'ok' | 'err' | 'war' | 'inf' | 'py' | 'default';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  children,
  className,
}) => {
  return (
    <span
      className={clsx(
        'bui-badge',
        { [`bui-badge--${variant}`]: variant !== 'default' },
        className
      )}
    >
      {children}
    </span>
  );
};
