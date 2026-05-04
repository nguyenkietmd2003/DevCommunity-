import { Avatar, Empty } from 'antd';

import { IDataComment } from 'src/interface/comment';

interface IProps {
  comments: IDataComment[];
}

const layTenNguoiDung = (comment: IDataComment) => {
  return (
    comment.user?.fullName ||
    comment.user?.username ||
    comment.user?.email ||
    comment.userId ||
    'Unknown author'
  );
};

const layChuCaiDau = (name: string) => name.trim().slice(0, 1).toUpperCase();

export default function PostCommentList({ comments }: IProps) {
  if (!comments.length) {
    return (
      <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-8">
        <Empty description="Chua co comment nao" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => {
        const tenNguoiDung = layTenNguoiDung(comment);

        return (
          <div key={comment._id} className="flex gap-3 rounded-lg bg-gray-50 px-3 py-3">
            <Avatar size={36} src={comment.user?.avatar}>
              {layChuCaiDau(tenNguoiDung)}
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-sm font-semibold text-gray-900">{tenNguoiDung}</div>
                <div className="text-[11px] text-gray-400">
                  {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                </div>
              </div>
              <div className="mt-1 whitespace-pre-wrap text-sm text-gray-700">{comment.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
