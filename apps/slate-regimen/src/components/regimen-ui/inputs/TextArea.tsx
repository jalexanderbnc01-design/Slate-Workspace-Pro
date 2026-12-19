import React from 'react';
import type { LabeledProps } from '../types';

interface TextAreaProps extends LabeledProps, React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  resize?: 'none' | 'vertical' | 'both';
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(({
  label,
  description,
  required,
  disabled,
  error,
  resize = 'vertical',
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-ta-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="regimen-ui-field__label">
          {label}
          {required && <span className="regimen-ui-field__required" aria-hidden>*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={!!error}
        className={['regimen-ui-textarea', `regimen-ui-textarea--resize-${resize}`, error ? 'regimen-ui-textarea--error' : ''].filter(Boolean).join(' ')}
        {...rest}
      />
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
    </div>
  );
});
TextArea.displayName = 'TextArea';
