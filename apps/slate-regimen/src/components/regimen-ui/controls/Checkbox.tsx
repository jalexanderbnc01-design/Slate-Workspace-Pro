import React from 'react';
import { Check, Minus } from 'lucide-react';
import type { BaseProps } from '../types';

interface CheckboxProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  indeterminate?: boolean;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  indeterminate = false,
  disabled,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-cb-${Math.random().toString(36).slice(2, 8)}`;
  const internalRef = React.useRef<HTMLInputElement>(null);
  const resolvedRef = (ref as React.RefObject<HTMLInputElement>) ?? internalRef;

  React.useEffect(() => {
    if (resolvedRef.current) resolvedRef.current.indeterminate = indeterminate;
  }, [indeterminate, resolvedRef]);

  return (
    <label htmlFor={inputId} className={['regimen-ui-checkbox', disabled ? 'regimen-ui-checkbox--disabled' : '', className].filter(Boolean).join(' ')}>
      <span className="regimen-ui-checkbox__box">
        <input ref={resolvedRef} id={inputId} type="checkbox" disabled={disabled} className="regimen-ui-checkbox__input" {...rest} />
        <span className="regimen-ui-checkbox__mark" aria-hidden>
          {indeterminate ? <Minus size={10} /> : <Check size={10} />}
        </span>
      </span>
      {label && <span className="regimen-ui-checkbox__label">{label}</span>}
    </label>
  );
});
Checkbox.displayName = 'Checkbox';
