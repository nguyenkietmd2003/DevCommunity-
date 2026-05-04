import { useState } from 'react';
import { useRouter } from 'next/router';
import { Avatar, Button, Empty, message, Spin, Tag } from 'antd';
import { ArrowLeftOutlined, CommentOutlined, EyeOutlined, HeartFilled, HeartOutlined } from '@ant-design/icons';

import { postApi, userApi } from '@apis/index';
import PostCommentList from '../components/PostCommentList';
import PostMedia from '../components/PostMedia';
import { usePostDetail } from '../hooks/usePostDetail';

const layIdTuQuery = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
};

const layTenTacGia = (author?: {
  fullName?: string;
  username?: string;
  email?: string;
}) => author?.fullName || author?.username || author?.email || 'Unknown author';

const layChuCaiDau = (name: string) => name.trim().slice(0, 1).toUpperCase();

export default function PostDetailPage() {
  const router = useRouter();
  const postId = layIdTuQuery(router.query.postId);
  const { baiViet, setBaiViet, danhSachBinhLuan, dangTai, loi } = usePostDetail(postId);
  const [dangLike, setDangLike] = useState(false);
  const [dangVote, setDangVote] = useState(false);

  const doiTrangThaiLike = async () => {
    if (!postId || !baiViet || dangLike) return;

    const daThich = !!baiViet.isLikedByMe;
    const soLikeHienTai = baiViet.likesCount ?? baiViet.likes?.length ?? 0;

    setDangLike(true);
    setBaiViet({
      ...baiViet,
      isLikedByMe: !daThich,
      likesCount: Math.max(0, soLikeHienTai + (daThich ? -1 : 1)),
    });

    try {
      const response = await postApi.toggleLike(postId);
      setBaiViet((prev) =>
        prev
          ? {
              ...prev,
              isLikedByMe: response.isLikedByMe,
              likesCount: response.likesCount,
            }
          : prev,
      );
    } catch (_error) {
      setBaiViet((prev) =>
        prev
          ? {
              ...prev,
              isLikedByMe: daThich,
              likesCount: soLikeHienTai,
            }
          : prev,
      );
    } finally {
      setDangLike(false);
    }
  };

  const voteTacGia = async () => {
    const authorId = baiViet?.author?.id || baiViet?.author?._id || baiViet?.authorId;
    if (!authorId || dangVote) return;

    setDangVote(true);
    try {
      const response = await userApi.toggleVote(authorId);
      setBaiViet((prev) =>
        prev
          ? {
              ...prev,
              author: {
                ...prev.author,
                voteCount: response.voteCount,
                isVotedByMe: response.isVotedByMe,
              },
            }
          : prev,
      );
      message.success(response.isVotedByMe ? 'Da vote tac gia' : 'Da bo vote tac gia');
    } catch (_error) {
      message.error('Khong vote duoc tac gia');
    } finally {
      setDangVote(false);
    }
  };

  if (dangTai) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-100">
        <Spin />
      </div>
    );
  }

  if (loi || !baiViet) {
    return (
      <div className="bg-gray-100 px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-lg bg-white p-8 shadow-sm">
          <Button icon={<ArrowLeftOutlined />} onClick={() => router.back()}>
            Quay lai
          </Button>
          <div className="mt-8">
            <Empty description={loi || 'Khong tim thay bai viet'} />
          </div>
        </div>
      </div>
    );
  }

  const tenTacGia = layTenTacGia(baiViet.author || baiViet.user);
  const soLike = baiViet.likesCount ?? baiViet.likes?.length ?? 0;
  const soComment = danhSachBinhLuan.length || baiViet.commentsCount || 0;
  const soView = baiViet.viewCount || 0;
  const daThich = !!baiViet.isLikedByMe;
  const authorVoteCount = baiViet.author?.voteCount || 0;
  const daVoteTacGia = !!baiViet.author?.isVotedByMe;

  return (
    <div className="min-h-full bg-gray-100 px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => router.back()}>
          Quay lai
        </Button>

        <article className="rounded-lg bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3 border-b border-gray-100 pb-4">
            <Avatar size={48} src={baiViet.author?.avatar || baiViet.user?.avatar}>
              {layChuCaiDau(tenTacGia)}
            </Avatar>

            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => router.push(`/user/${baiViet.author?.id || baiViet.author?._id || baiViet.authorId}`)}
                className="truncate text-base font-semibold text-gray-900 hover:text-blue-600"
              >
                {tenTacGia}
              </button>
              <div className="text-xs text-gray-500">
                {baiViet.createdAt ? new Date(baiViet.createdAt).toLocaleString() : 'Bai viet'}
              </div>
              <div className="mt-1 text-xs text-gray-500">{authorVoteCount} vote tac gia</div>
            </div>
            <Button loading={dangVote} onClick={voteTacGia} type={daVoteTacGia ? 'primary' : 'default'}>
              {daVoteTacGia ? 'Da vote' : 'Vote tac gia'}
            </Button>
          </div>

          <div className="space-y-4 py-5">
            <div>
              <h1 className="text-2xl font-semibold leading-tight text-gray-950">
                {baiViet.title || 'Bai viet khong co tieu de'}
              </h1>
              <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-gray-700">{baiViet.content}</p>
            </div>

            {!!baiViet.tags?.length && (
              <div className="flex flex-wrap gap-2">
                {baiViet.tags.map((tag) => (
                  <Tag key={tag.id || tag._id || tag.name} color="blue">
                    #{tag.name || tag.slug || tag.id || tag._id}
                  </Tag>
                ))}
              </div>
            )}

            <PostMedia images={baiViet.images || []} files={baiViet.files || []} />
          </div>

          <div className="flex items-center gap-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
            <button
              type="button"
              onClick={doiTrangThaiLike}
              disabled={dangLike}
              className={`inline-flex items-center gap-2 rounded-md px-2 py-1 font-medium transition ${
                daThich ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {daThich ? <HeartFilled /> : <HeartOutlined />}
              {daThich ? 'Da thich' : 'Thich'} ({soLike})
            </button>
            <span className="inline-flex items-center gap-2">
              <CommentOutlined />
              {soComment} comment
            </span>
            <span className="inline-flex items-center gap-2">
              <EyeOutlined />
              {soView} view
            </span>
          </div>
        </article>

        <section className="rounded-lg bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Comment</h2>
            <span className="text-sm text-gray-500">{soComment} binh luan</span>
          </div>
          <PostCommentList comments={danhSachBinhLuan} />
        </section>
      </div>
    </div>
  );
}
