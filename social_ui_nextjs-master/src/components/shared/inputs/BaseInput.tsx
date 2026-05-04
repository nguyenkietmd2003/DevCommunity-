import { Input } from 'antd';
import React, { ReactNode } from 'react';

interface Props {
  value: string | number;
  name: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onFocus?;
  title?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  className?: string;
  classNameInput?: string;
  disabled?: boolean;
  type?: string;
  style?;
  suffix?: ReactNode;
  prefix?: ReactNode;
  pattern?: string;
  onKeyDown?;
  autoFocus?: boolean;
}

export function BaseInput(props: Props) {
  const {
    value,
    onChange,
    onBlur,
    onFocus,
    name,
    title,
    placeholder,
    required = false,
    error,
    className,
    type = 'text',
    pattern,
    onKeyDown,
    classNameInput = '',
    disabled = false,
    autoFocus = false,
    prefix,
    ...prop
  } = props;

  return (
    <div className={className}>
      {title && (
        <label htmlFor={name} className="text-[#1C125F] font-medium mb-1 md:mb-2 block">
          {title} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <Input
        autoFocus={autoFocus}
        size="large"
        onBlur={onBlur}
        onFocus={onFocus}
        autoComplete="off"
        id={name}
        value={value}
        type={type}
        disabled={disabled}
        onChange={onChange}
        className={`${
          classNameInput
            ? classNameInput
            : 'h-12 rounded-md font-medium text-gray-600 placeholder:font-normal'
        } ${error ? '!border-red-600' : ''}`}
        placeholder={placeholder}
        status={error ? 'error' : ''}
        prefix={prefix}
        {...prop}
      />
      {error && <span className="text-red-600 text-[10px] md:text-sm">{error}</span>}
    </div>
  );
}
