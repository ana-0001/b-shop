import React from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import clsx from 'clsx';

// ============================================================
// Tooltip Component — BUI (Radix UI Tooltip)
// ============================================================

export interface TooltipProps {
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  variant?: 'default' | 'error' | 'success';
  delayDuration?: number;
  children: React.ReactElement;
  className?: string;
}

export const TooltipWrapper: React.FC<TooltipProps> = ({
  content,
  side = 'top',
  variant = 'default',
  delayDuration = 300,
  children,
  className,
}) => {
  return (
    <Tooltip.Provider delayDuration={delayDuration}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          {children}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side={side}
            sideOffset={6}
            className={clsx(
              'bui-tooltip',
              { [`bui-tooltip--${variant}`]: variant !== 'default' },
              className
            )}
          >
            {content}
            <Tooltip.Arrow className="bui-tooltip-arrow" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
