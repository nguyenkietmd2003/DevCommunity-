import { Empty, List, Spin } from 'antd';
import React from 'react';



interface BaseListProps<T> {
  data: T[];
  loading?: boolean;
  renderItem: (item: T, index: number) => React.ReactNode;
  rowKey?: (item: T) => string;
}



export default function BaseList<T>({
  data,
  loading,
  renderItem,
  rowKey,
}: BaseListProps<T>) {
  return (
    <Spin spinning={loading}>
      <List
        dataSource={data}
        locale={{ emptyText: <Empty description="No data" /> }}
        renderItem={(item, index) => (
          <List.Item key={rowKey ? rowKey(item) : index}>
            {renderItem(item, index)}
          </List.Item>
        )}
      />
    </Spin>
  );
}
