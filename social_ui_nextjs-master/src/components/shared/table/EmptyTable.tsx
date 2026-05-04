import { ReactNode } from "react";




interface Props{
    text:ReactNode
}

export function EmptyTable(props:Props) {
    const { text } = props;

    return (
        <div className="text-center py-8">
            <img src="/public/img/table-notfound.svg" alt="not-found" className="mx-auto mb-3"/>
            <div className="text-lg font-bold text-purple-700">{text || 'Chưa có dữ liệu nào'}</div>
        </div>
    )

}