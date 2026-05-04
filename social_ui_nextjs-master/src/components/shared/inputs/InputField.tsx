import { If } from '@components/condition';
import { DatePicker, Input } from 'antd';
import { FormikProps } from 'formik';
import { ReactNode } from 'react';
import { CSSProperties } from 'styled-components';

interface Props {
  className?: string;
  name?: string;
  type?: string;
  value?: string;
  messageError?: any;
  placeholder?: string;
  onChange?: (event: any) => void;
  disabled?: boolean;
  errStyle?: CSSProperties;
  errClass?: string;
  style?: CSSProperties;
  labelStyle?: CSSProperties;
  label?: string;
  labelClass?: string;
  formik: FormikProps<any>;
  showMessageError?: boolean;
  suffix?: ReactNode;
  prefix?: ReactNode;
  layoutClass?: string;
  showRequireSign?: boolean;
  format?: string;
  disabledDate?: (string) => boolean;
  defaultPickerValue?: any;
  autoFocus?: boolean;
}

export function InputField({
  messageError = '',
  onChange,
  className = '',
  errStyle = {},
  errClass = '',
  label,
  labelStyle = {},
  labelClass = '',
  formik,
  name,
  showMessageError = true,
  type,
  suffix,
  prefix,
  layoutClass = '',
  showRequireSign = false,
  format = '',
  disabledDate,
  defaultPickerValue,
  autoFocus = false,
  ...props
}: Props) {
  const isError = formik.touched[name] && formik.errors[name];
  const messageErr = formik.errors[name] as string;

  return (
    <div className={`${layoutClass}`}>
      {label && (
        <div>
          <span className={`${labelClass}`} style={labelStyle}>
            {label}
          </span>
          {showRequireSign && <span className="ml-1 text-red-600">*</span>}
        </div>
      )}
      <If
        condition={type === 'date'}
        Then={
          <div className={`date-picker-focus ${className}`}>
            <DatePicker
              inputReadOnly
              format={format}
              disabledDate={disabledDate}
              defaultPickerValue={defaultPickerValue}
              className={`w-full h-12 group rounded-lg border border-gray_300 ${
                isError && 'error'
              }`}
              onChange={(e)=> (onChange ? onChange(e) : formik.setFieldValue(name,e))}
              value={formik.values?.[name]}
              suffixIcon={
                <img className={`w-4 ${formik.values?.[name] ? 'group-hover:hidden' : '' }`} alt='' src=''/>
                //src celander
              }
              {...props}
            />
          </div>
        }
        Else={
            <Input
            autoFocus={autoFocus}
            type={type}
            suffix={suffix}
            prefix={prefix}
            value={formik.values?.[name]}
            className={`${isError && 'error'} ${className} `}
            onChange={(e)=> (onChange ? onChange(e) : formik.setFieldValue(name, e.target.value))}
            {...props}
            />
        }
      />
      {isError && showMessageError && (
        <h6 className={`auth-page--input-message-error ${errClass}`} style={errStyle}>
          {messageError || messageErr}
        </h6>
      )}
    </div>
  );
}
