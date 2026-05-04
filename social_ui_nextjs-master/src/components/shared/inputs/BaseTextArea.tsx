import Input, { TextAreaProps } from 'antd/es/input';
import React, { ReactNode } from 'react';
import styled from 'styled-components';

interface Props extends TextAreaProps {
  value: string | number;
  name: string;
  onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  maxLength?: number;
  rows?: number;
  title?: any;
  placeholder?: string;
  error?: string;
  required?: boolean;
  className?: string;
  classNameInput?: string;
  disabled?: boolean;
  style?;
  suffix?: ReactNode;
}

export function BaseTextArea(props: Props) {
  const {
    value,
    onChange,
    name,
    title,
    placeholder,
    required = false,
    error,
    className,
    rows = 3,
    classNameInput = '',
    disabled = false,
    maxLength,
    ...prop
  } = props;

 return (
    <div className={className}>
      {title && (
        <label
          htmlFor={name}
          className="typography-h6 text-purple_700 font-medium mb-1 md:mb-2 block"
        >
          {title} {required && <span className="text-error">*</span>}
        </label>
      )}
      <div className="relative">
        <TextAreaContainer
          rows={rows}
          size="large"
          autoComplete="off"
          id={name}
          name={name}
          value={value}
          disabled={disabled}
          onChange={onChange}
          maxLength={maxLength}
          className={`${
            classNameInput
              ? classNameInput
              : 'rounded-md font-medium text-base text-gray_600 placeholder:font-normal '
          } ${error ? '!border-error' : ''}`}
          placeholder={placeholder}
          status={error ? 'error' : ''}
          {...prop}
        />
        {maxLength && (
          <div className="absolute bottom-3.5 right-4 text-xs font-medium text-gray_400">
            {String(value).length}/{maxLength}
          </div>
        )}
      </div>
      {error && <span className="text-error text-[10px] md:text-sm">{error}</span>}
    </div>
  );
}

const TextAreaContainer = styled(Input.TextArea)`
  &::-webkit-scrollbar-thumb {
    background: #ff8800 !important;
    border-radius: 6px;
    opacity: 0.5;
  }

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
    color: #ff8800 !important;
  }
`;
