import React from 'react';
import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import clsx from 'clsx';

// ============================================================
// Modal Component — BUI (Radix UI Dialog)
// ============================================================

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'default' | 'danger' | 'confirm';
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  variant = 'default',
  className,
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bui-modal-overlay" />
        <Dialog.Content
          className={clsx('bui-modal', className)}
          aria-describedby={description ? undefined : undefined}
        >
          {title && (
            <div className="bui-modal-header">
              <Dialog.Title className="bui-modal-title">{title}</Dialog.Title>
              <Dialog.Close asChild>
                <button className="bui-modal-close" aria-label="إغلاق">
                  <X size={20} />
                </button>
              </Dialog.Close>
            </div>
          )}
          {description && (
            <Dialog.Description className="bui-modal-body">{description}</Dialog.Description>
          )}
          {!description && children && <div className="bui-modal-body">{children}</div>}
          {footer && <div className="bui-modal-footer">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
