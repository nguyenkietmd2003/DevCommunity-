import { Input } from 'antd';
import { FormikProps } from 'formik';
import { CSSProperties, ReactNode } from 'react';

interface Props {
  className?: string;
  wrapClassName?: string;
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
}

export function InputPasswordField({
  messageError = '',
  onChange,
  className = '',
  wrapClassName = '',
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
          {showRequireSign && <span className="ml-1 text-error">*</span>}
        </div>
      )}

      <Input.Password
        iconRender={(visible) =>
          visible ? (
            <img src="/icons/icon-eye.svg" alt="" />
          ) : (
            <img src="/icons/icon-eye-slash.svg" alt="" />
          )
        }
        type={type}
        suffix={suffix}
        prefix={prefix}
        value={formik.values?.[name]}
        className={`${isError && 'error'} ${className}`}
        onChange={(e) => (onChange ? onChange(e) : formik.setFieldValue(name, e.target.value))}
        {...props}
      />

      {isError && showMessageError && (
        <h6 className={`auth-page--input-message-error ${errClass}`} style={errStyle}>
          {messageError || messageErr}
        </h6>
      )}
    </div>
  );
}
