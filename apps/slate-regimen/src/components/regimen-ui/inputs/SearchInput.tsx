import React from 'react';
import { Search, X } from 'lucide-react';
import type { BaseProps, Size } from '../types';

interface SearchInputProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: Size;
  onClear?: () => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(({
  size = 'md',
  onClear,
  value,
  className = '',
  ...rest
}, ref) => (
  <div className={['regimen-ui-search', `regimen-ui-search--${size}`, className].filter(Boolean).join(' ')}>
    <Search className="regimen-ui-search__icon" aria-hidden />
    <input
      ref={ref}
      type="search"
      value={value}
      className="regimen-ui-input regimen-ui-search__input"
      {...rest}
    />
    {onClear && value && (
      <button type="button" onClick={onClear} aria-label="Clear search" className="regimen-ui-search__clear">
        <X size={14} />
      </button>
    )}
  </div>
));
SearchInput.displayName = 'SearchInput';
