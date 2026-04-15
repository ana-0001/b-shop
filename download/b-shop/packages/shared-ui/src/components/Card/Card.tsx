import React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

// ============================================================
// Card Component — BUI
// ============================================================

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'outlined' | 'flat';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  children: ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      padding = 'lg',
      hoverable = false,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const paddingMap: Record<string, string> = {
      none: 'p-0',
      sm: 'p-sm',
      md: 'p-md',
      lg: 'p-lg',
    };

    return (
      <div
        ref={ref}
        className={clsx(
          'bui-card',
          `bui-card--${variant}`,
          { 'bui-card--no-hover': !hoverable },
          paddingMap[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
