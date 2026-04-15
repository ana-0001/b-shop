import React from 'react';
import clsx from 'clsx';

// ============================================================
// Spinner Component — BUI
// ============================================================

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className }) => {
  return <div className={clsx('bui-spinner', `bui-spinner--${size}`, className)} role="status" aria-label="جاري التحميل" />;
};
