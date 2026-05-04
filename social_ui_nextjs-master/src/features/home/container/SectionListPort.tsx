import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { Avatar, Button, Empty, Image, Input, Spin, Tag } from 'antd';
import {
  CommentOutlined,
  FileOutlined,
  HeartFilled,
  HeartOutlined,
  MessageOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import cookie from 'react-cookies';

import { commentApi, postApi } from '@apis/index';
import { useListPost } from '../hook/useListPost';
import ChatRoomModal from './ChatRoomModal';
import { IChatUser } from 'src/interface/chat';
import { IDataComment } from 'src/interface/comment';
import { IDataPost, IPostAuthor } from 'src/interface/post';

const normalizeId = (value: unknown): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    const data = value as Record<string, unknown>;
    const nestedId = data._id || data.id || data.$oid;
    return typeof nestedId === 'string' ? nestedId : '';
  }

  return '';
};

const resolveAuthor = (post: IDataPost): IChatUser | null => {
  const author = post.author || post.user;
  const authorId = normalizeId(author?._id || author?.id || post.authorId);

  if (!authorId) return null;

  return {
    _id: authorId,
    fullName: author?.fullName,
    username: author?.username,
    email: author?.email,
    avatar: author?.avatar,
  };
};

const resolveAuthorName = (author: IPostAuthor | undefined, authorId: string, isSelf: boolean) => {
  if (isSelf) return author?.fullName || author?.username || author?.email || 'Ban';
  return author?.fullName || author?.username || author?.email || authorId || 'Unknown author';
};

const getInitials = (name: string) => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

export default function SectionListPost() {
  const router = useRouter();
  const [selectedTagId, setSelectedTagId] = useState('');
  const listParams = useMemo(() => ({ tagId: selectedTagId || undefined }), [selectedTagId]);
  const { post, loading, setPost } = useListPost(listParams);
  const currentUserId = useMemo(() => normalizeId(cookie.load('user_id') || ''), []);
  const [trendingTags, setTrendingTags] = useState<Array<{ id: string; _id: string; name: string; postsCount: number }>>([]);
  const [selectedAuthor, setSelectedAuthor] = useState<IChatUser | null>(null);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, IDataComment[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentSubmitting, setCommentSubmitting] = useState<Record<string, boolean>>({});
  const [likingPost, setLikingPost] = useState<Record<string, boolean>>({});

  useEffect(() => {
    postApi.getTrendingTags().then((response) => setTrendingTags(response || [])).catch(() => undefined);
  }, []);

  const loadComments = async (postId: string) => {
    if (!postId) return;

    setLoadingComments((prev) => ({ ...prev, [postId]: true }));

    try {
      const response = await commentApi.getComments(postId);
      setCommentsByPost((prev) => ({ ...prev, [postId]: response || [] }));
      setPost((prev) =>
        prev.map((item) =>
          item._id === postId || item.id === postId
            ? { ...item, commentsCount: response?.length ?? item.commentsCount }
            : item,
        ),
      );
    } finally {
      setLoadingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const toggleComments = async (postId: string) => {
    const nextExpanded = !expandedComments[postId];
    setExpandedComments((prev) => ({ ...prev, [postId]: nextExpanded }));

    if (nextExpanded && !commentsByPost[postId]) {
      const currentPost = post.find((item) => item._id === postId || item.id === postId);
      if (currentPost?.comments?.length) {
        setCommentsByPost((prev) => ({ ...prev, [postId]: currentPost.comments || [] }));
      } else {
        await loadComments(postId);
      }
    }
  };

  const handleCreateComment = async (event: FormEvent<HTMLFormElement>, postItem: IDataPost) => {
    event.preventDefault();

    const postId = postItem._id || postItem.id || '';
    const content = (commentDrafts[postId] || '').trim();

    if (!postId || !currentUserId || !content || commentSubmitting[postId]) return;

    setCommentSubmitting((prev) => ({ ...prev, [postId]: true }));

    try {
      const response = await commentApi.createComment({ postId, userId: currentUserId, content });
      const optimisticComment: IDataComment = {
        _id: response?._id || `${postId}-${Date.now()}`,
        postId,
        userId: currentUserId,
        content,
        createdAt: response?.createdAt || new Date().toISOString(),
        user: { _id: currentUserId, username: 'You' },
      };

      setCommentsByPost((prev) => ({ ...prev, [postId]: [...(prev[postId] || []), optimisticComment] }));
      setPost((prev) =>
        prev.map((item) =>
          item._id === postId || item.id === postId
            ? { ...item, commentsCount: (item.commentsCount || 0) + 1 }
            : item,
        ),
      );
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } finally {
      setCommentSubmitting((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const moChiTietBaiViet = (postId: string) => {
    if (!postId) return;
    router.push(`/post/${postId}`);
  };

  const moTrangCaNhan = (authorId: string) => {
    if (!authorId) return;
    router.push(`/user/${authorId}`);
  };

  const handleToggleLike = async (postId: string) => {
    if (!postId || likingPost[postId]) return;

    const currentPost = post.find((item) => item._id === postId || item.id === postId);
    const currentLiked = !!currentPost?.isLikedByMe;
    const currentLikesCount = currentPost?.likesCount ?? currentPost?.likes?.length ?? 0;

    setLikingPost((prev) => ({ ...prev, [postId]: true }));
    setPost((prev) =>
      prev.map((item) =>
        item._id === postId || item.id === postId
          ? {
              ...item,
              isLikedByMe: !currentLiked,
              likesCount: Math.max(0, currentLikesCount + (currentLiked ? -1 : 1)),
            }
          : item,
      ),
    );

    try {
      const response = await postApi.toggleLike(postId);
      setPost((prev) =>
        prev.map((item) =>
          item._id === postId || item.id === postId
            ? { ...item, isLikedByMe: response.isLikedByMe, likesCount: response.likesCount }
            : item,
        ),
      );
    } catch (_error) {
      setPost((prev) =>
        prev.map((item) =>
          item._id === postId || item.id === postId
            ? { ...item, isLikedByMe: currentLiked, likesCount: currentLikesCount }
            : item,
        ),
      );
    } finally {
      setLikingPost((prev) => ({ ...prev, [postId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-3xl space-y-4 pb-6">
        {!!trendingTags.length && (
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="mb-3 text-sm font-semibold text-gray-900">Tag thinh hanh</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTagId('')}
                className={`rounded-full border px-3 py-1 text-sm ${
                  !selectedTagId ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'
                }`}
              >
                Tat ca
              </button>
              {trendingTags.map((tag) => {
                const tagId = tag.id || tag._id;
                return (
                  <button
                    key={tagId}
                    type="button"
                    onClick={() => setSelectedTagId(tagId)}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      selectedTagId === tagId ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    #{tag.name} <span className="text-xs opacity-70">{tag.postsCount}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {!post.length && (
          <div className="py-6">
            <Empty description="Khong co bai viet" />
          </div>
        )}
        {post.map((item) => {
          const author = resolveAuthor(item);
          const postId = item._id || item.id || '';
          const authorId = normalizeId(author?._id || item.authorId || '');
          const isOwnPost = !!currentUserId && !!authorId && authorId === currentUserId;
          const authorName = resolveAuthorName(item.author || item.user, authorId, isOwnPost);
          const canOpenChat = !!author && !!authorId && !isOwnPost;
          const isCommentsExpanded = !!expandedComments[postId];
          const comments = commentsByPost[postId] || item.comments || [];
          const soLike = item.likesCount ?? item.likes?.length ?? 0;
          const soComment = item.commentsCount || comments.length || 0;
          const liked = !!item.isLikedByMe;
          const previewImages = (item.images || []).slice(0, 3);
          const soFile = item.files?.length || 0;

          return (
            <article
              key={postId}
              className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:border-gray-300 hover:shadow-md"
            >
              <div className="flex items-start gap-3 px-5 pt-5">
                <button
                  type="button"
                  onClick={() => moTrangCaNhan(authorId)}
                  disabled={!authorId}
                  className="shrink-0 rounded-full disabled:cursor-default"
                >
                  <Avatar size={44} src={author?.avatar}>
                    {getInitials(authorName)}
                  </Avatar>
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moTrangCaNhan(authorId)}
                      className="truncate text-sm font-semibold text-gray-950 hover:text-blue-600"
                    >
                      {authorName}
                    </button>
                    {isOwnPost && (
                      <span className="rounded-full bg-gray-100 px-2 py-[2px] text-[11px] text-gray-500">
                        Ban
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-gray-500">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Vua dang'}
                  </div>
                </div>

                {canOpenChat && (
                  <Button size="small" icon={<MessageOutlined />} onClick={() => setSelectedAuthor(author)}>
                    Nhan tin
                  </Button>
                )}
              </div>

              <button type="button" onClick={() => moChiTietBaiViet(postId)} className="block w-full px-5 py-4 text-left">
                {item.title && <h2 className="mb-2 text-lg font-semibold leading-snug text-gray-950">{item.title}</h2>}
                <div className="whitespace-pre-wrap text-[15px] leading-6 text-gray-800">{item.content}</div>
              </button>

              {!!item.tags?.length && (
                <div className="flex flex-wrap gap-2 px-5 pb-4">
                  {item.tags.map((tag) => (
                    <Tag key={tag.id || tag._id || tag.name} color="blue" className="m-0">
                      #{tag.name || tag.slug || tag.id || tag._id}
                    </Tag>
                  ))}
                </div>
              )}

              {!!previewImages.length && (
                <div className="grid grid-cols-3 gap-1 border-y border-gray-100 bg-gray-50">
                  {previewImages.map((imageUrl, index) => (
                    <button
                      key={`${imageUrl}-${index}`}
                      type="button"
                      onClick={() => moChiTietBaiViet(postId)}
                      className="relative aspect-[4/3] overflow-hidden bg-gray-100"
                    >
                      <Image src={imageUrl} alt={`post-${postId}-${index}`} preview={false} className="h-full w-full object-cover" />
                      {index === 2 && (item.images || []).length > 3 && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-lg font-semibold text-white">
                          +{(item.images || []).length - 3}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {soFile > 0 && (
                <button
                  type="button"
                  onClick={() => moChiTietBaiViet(postId)}
                  className="mx-5 mb-4 flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <FileOutlined className="text-blue-600" />
                  {soFile} file dinh kem
                </button>
              )}

              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-500">
                <div className="flex items-center gap-4">
                  <span>{soLike} like</span>
                  <span className="inline-flex items-center gap-1">
                    <EyeOutlined />
                    {item.viewCount || 0} view
                  </span>
                  <span>{soComment} comment</span>
                </div>
                <button type="button" onClick={() => moChiTietBaiViet(postId)} className="font-medium text-blue-600 hover:text-blue-700">
                  Xem chi tiet
                </button>
              </div>

              <div className="grid grid-cols-2 border-t border-gray-100 px-2 py-1">
                <button
                  type="button"
                  onClick={() => handleToggleLike(postId)}
                  disabled={!!likingPost[postId]}
                  className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                    liked ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {liked ? <HeartFilled /> : <HeartOutlined />}
                  {liked ? 'Da thich' : 'Thich'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleComments(postId)}
                  className="flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  <CommentOutlined />
                  Binh luan
                </button>
              </div>

              <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                <button
                  type="button"
                  onClick={() => toggleComments(postId)}
                  className="mb-3 text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  {isCommentsExpanded ? 'An binh luan' : `Xem binh luan (${soComment})`}
                </button>

                {isCommentsExpanded && (
                  <div className="mb-3 space-y-3">
                    {loadingComments[postId] ? (
                      <Spin size="small" />
                    ) : comments.length ? (
                      comments.map((comment) => {
                        const commentAuthor =
                          comment.user?.fullName ||
                          comment.user?.username ||
                          comment.user?.email ||
                          comment.userId ||
                          'Unknown author';

                        return (
                          <div key={comment._id} className="flex gap-2">
                            <Avatar size={32}>{getInitials(commentAuthor)}</Avatar>
                            <div className="min-w-0 rounded-2xl bg-white px-3 py-2 shadow-sm">
                              <div className="text-sm font-semibold text-gray-900">{commentAuthor}</div>
                              <div className="whitespace-pre-wrap text-sm text-gray-700">{comment.content}</div>
                              <div className="mt-1 text-[11px] text-gray-400">
                                {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="rounded-lg bg-white px-3 py-4 text-sm text-gray-500">
                        Chua co binh luan nao.
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={(event) => handleCreateComment(event, item)} className="flex items-center gap-2">
                  <Avatar size={34}>ME</Avatar>
                  <Input
                    value={commentDrafts[postId] || ''}
                    onChange={(event) =>
                      setCommentDrafts((prev) => ({ ...prev, [postId]: event.target.value }))
                    }
                    placeholder="Viet binh luan..."
                    className="rounded-full"
                  />
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={!!commentSubmitting[postId]}
                    disabled={!(commentDrafts[postId] || '').trim()}
                  >
                    Gui
                  </Button>
                </form>
              </div>
            </article>
          );
        })}
      </div>

      <ChatRoomModal open={!!selectedAuthor} author={selectedAuthor} onClose={() => setSelectedAuthor(null)} />
    </>
  );
}
