import { If } from "@components/condition";
import { Pagination } from "antd";




interface IProps{
    currentPage:number;
    total:number;
    pageLimit:number
    onPageChange:(page:number, pageSize:number)=> void
    className?:string
    hideOnSinglePage?:boolean
}



export function CustomePaginationBrand({
 currentPage,
  total,
  pageLimit,
  onPageChange,
  className = '',
  hideOnSinglePage = false,
}:IProps) {
    return (
        <If
        condition={total}
        Then={
            <div className="relative flex lg:block">
                <Pagination
                className={`custom-pagination ${className? className : ''}`}
                defaultCurrent={1}
                current={currentPage}
                total={total}
                pageSize={pageLimit}
                onChange={onPageChange}
                hideOnSinglePage={hideOnSinglePage}
                responsive
                />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 text-base block font-bold text-[#6C727F] mr-2">
                    Total: {total}
                </div>
            </div>

        }
        />
    )
}