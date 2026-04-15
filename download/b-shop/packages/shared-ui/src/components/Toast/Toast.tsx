import { Toaster as SonnerToaster } from 'sonner';

// ============================================================
// Toast Component — BUI (Sonner wrapper)
// ============================================================

export interface ToastProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  richColors?: boolean;
  closeButton?: boolean;
}

export const Toaster: React.FC<ToastProps> = ({
  position = 'bottom-right',
  richColors = true,
  closeButton = true,
}) => {
  return (
    <SonnerToaster
      position={position}
      richColors={richColors}
      closeButton={closeButton}
      toastOptions={{
        duration: 3000,
        style: {
          fontFamily: 'Inter, sans-serif',
        },
      }}
    />
  );
};

// Re-export sonner functions for convenience
export { toast } from 'sonner';
