import { If } from '@components/condition';
import { ReactNode } from 'react';
import { InfoCircleOutlined } from '@ant-design/icons';

interface Props {
  className?: string;
  message: ReactNode;
  messageClass?: string;
  icon?: string;
  iconClass?: string;
}

export function AlertCustome({
  iconClass = 'text-error',
  className = '',
  icon = '',
  message = '',
  messageClass = '',
}: Props) {
  return (
    <div className={`h-12 w-full flex items-center ${className}`}>
      <If
        condition={icon}
        Then={<img src={icon} alt="alt_img" />}
        Else={<InfoCircleOutlined className={iconClass} style={{ fontSize: 24 }} />}
      />
      <span className={`ml-3 text-[12px] text-black ${messageClass}`}>{message}</span>
    </div>
  );
}
