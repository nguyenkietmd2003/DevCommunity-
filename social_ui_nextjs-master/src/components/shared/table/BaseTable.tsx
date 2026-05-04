import { TableProps } from 'antd';
import Table, { ColumnsType } from 'antd/es/table';
import { ReactNode } from 'react';
import styles from './styles.module.scss';
import { EmptyTable } from './EmptyTable';


interface Props<T> extends TableProps<T> {
  hideTopBorder?: boolean;
  onClickRecover?: (record: T) => void;
  onClickRemove?: (record: T) => void;
  bordered?: boolean;
  isModeTrash?: boolean;
  showAction?: boolean;
  emptyText?: ReactNode;
}



export function BaseTable<T>({

  hideTopBorder = false,
  dataSource,
  columns,
  pagination,
  loading,
  onClickRecover,
  onClickRemove,
  bordered,
  isModeTrash,
  emptyText,
  onChange,
  scroll,
  showAction = false,
  ...props
}:Props<T>) {
    const actionColumn: ColumnsType<T> = [
    {
      key: 'action',
      width: 30,
      render: (value, record: T) => (
        <div className="flex gap-2 icon-button-table">
          {isModeTrash ? (
            <>
              <div
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onClickRemove(record);
                }}
              >
                Trash
              </div>
              <div
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onClickRecover(record);
                }}
              >
                Restore
              </div>
            </>
          ) : (
            <div
              className="flex justify-center cursor-pointer"
              onClick={(event) => {
                event.stopPropagation();
                onClickRemove(record);
              }}
            >
              Trash
            </div>
          )}
        </div>
      ),
    },
  ];


  const newColumn = showAction ? [...columns, ...actionColumn]: columns;


  return (
    <>
    {!hideTopBorder && <div className='border-t border-gray-200'/>}
    <Table
    showSorterTooltip={false}
    className={styles.tableWrap}
    dataSource={dataSource}
    columns={newColumn}
    pagination={pagination}
    loading={loading}
    bordered={bordered}
    onChange={onChange}
    scroll={scroll}
    locale={{
        emptyText: <EmptyTable text={emptyText || 'Chưa có dữ liệu nào'} />
    }}
    {...props}
    />
    
    </>
  )


}