import React from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';

// ============================================================
// Input Component — BUI
// ============================================================

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  success?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  showPasswordToggle?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      success,
      helperText,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      size = 'md',
      className,
      type,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const inputId = id || `input-${React.useId()}`;
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    const togglePassword = () => setShowPassword((prev) => !prev);

    const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={clsx('bui-input-wrapper', className)}>
        {label && (
          <label className="bui-input-label" htmlFor={inputId}>
            {label}
          </label>
        )}
        <div className="bui-input-container">
          {leftIcon && (
            <span className={clsx('bui-input-icon', 'bui-input-icon--left')}>{leftIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={clsx(
              'bui-input',
              {
                'bui-input--has-icon-left': leftIcon,
                'bui-input--has-icon-right': rightIcon || showPasswordToggle,
                'bui-input--error': hasError,
                'bui-input--success': hasSuccess,
              }
            )}
            aria-invalid={hasError || undefined}
            aria-describedby={
              hasError ? `${inputId}-error` : hasSuccess ? `${inputId}-success` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />
          {showPasswordToggle && (
            <button
              type="button"
              className="bui-input-icon bui-input-icon--right"
              onClick={togglePassword}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {rightIcon && !showPasswordToggle && (
            <span className={clsx('bui-input-icon', 'bui-input-icon--right')}>{rightIcon}</span>
          )}
          {hasError && (
            <span className="bui-input-icon bui-input-icon--right bui-input-icon--error">
              <AlertCircle size={18} />
            </span>
          )}
          {hasSuccess && (
            <span className="bui-input-icon bui-input-icon--right bui-input-icon--success">
              <CheckCircle size={18} />
            </span>
          )}
        </div>
        {hasError && (
          <span id={`${inputId}-error`} className="bui-input-helper bui-input-helper--error" role="alert">
            {error}
          </span>
        )}
        {hasSuccess && (
          <span id={`${inputId}-success`} className="bui-input-helper" style={{ color: 'var(--ok-color, hsl(145, 65%, 42%))' }}>
            {success}
          </span>
        )}
        {helperText && !hasError && !hasSuccess && (
          <span id={`${inputId}-helper`} className="bui-input-helper">
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
