import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { Avatar, Button, Empty, message, Spin, Tag } from 'antd';
import { ArrowLeftOutlined, EyeOutlined, HeartFilled, HeartOutlined } from '@ant-design/icons';
import cookie from 'react-cookies';

import { AdminLayout } from '@layouts/admin-layout';
import { postApi, userApi } from '@apis/index';
import { IChatUser } from 'src/interface/chat';
import { IDataPost } from 'src/interface/post';

const layIdTuQuery = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] || '' : value || '');

const layTen = (user?: IChatUser | null) => user?.fullName || user?.username || user?.email || 'Nguoi dung';

function UserProfilePage() {
  const router = useRouter();
  const userId = layIdTuQuery(router.query.userId);
  const currentUserId = useMemo(() => `${cookie.load('user_id') || ''}`, []);
  const isSelf = !!userId && userId === currentUserId;
  const [user, setUser] = useState<IChatUser | null>(null);
  const [posts, setPosts] = useState<IDataPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [likingPost, setLikingPost] = useState<Record<string, boolean>>({});
  const [dangVote, setDangVote] = useState(false);

  useEffect(() => {
    if (!userId) return;

    let mounted = true;
    setLoading(true);

    Promise.all([userApi.getUserDetail(userId), postApi.getlist({ authorId: userId })])
      .then(([userResponse, postResponse]) => {
        if (!mounted) return;
        setUser(userResponse || null);
        setPosts(postResponse || []);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [userId]);

  const toggleLike = async (postId: string) => {
    if (!postId || likingPost[postId]) return;

    const currentPost = posts.find((item) => item._id === postId || item.id === postId);
    const currentLiked = !!currentPost?.isLikedByMe;
    const currentLikesCount = currentPost?.likesCount ?? currentPost?.likes?.length ?? 0;

    setLikingPost((prev) => ({ ...prev, [postId]: true }));
    setPosts((prev) =>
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
      setPosts((prev) =>
        prev.map((item) =>
          item._id === postId || item.id === postId
            ? { ...item, isLikedByMe: response.isLikedByMe, likesCount: response.likesCount }
            : item,
        ),
      );
    } catch (_error) {
      setPosts((prev) =>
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

  const voteUser = async () => {
    if (!userId || isSelf || dangVote) return;

    setDangVote(true);
    try {
      const response = await userApi.toggleVote(userId);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              voteCount: response.voteCount,
              isVotedByMe: response.isVotedByMe,
            }
          : prev,
      );
      message.success(response.isVotedByMe ? 'Da vote nguoi dung' : 'Da bo vote nguoi dung');
    } catch (_error) {
      message.error('Khong vote duoc nguoi dung');
    } finally {
      setDangVote(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button icon={<ArrowLeftOutlined />} onClick={() => router.back()}>
        Quay lai
      </Button>

      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar size={72} src={user?.avatar}>
            {layTen(user).slice(0, 1).toUpperCase()}
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-2xl font-semibold text-gray-950">{layTen(user)}</div>
            <div className="text-sm text-gray-500">{user?.email || userId}</div>
            <div className="mt-2 text-sm text-gray-600">{posts.length} bai viet</div>
            <div className="mt-1 text-sm text-gray-600">{user?.voteCount || 0} vote</div>
          </div>
          {isSelf && (
            <Button onClick={() => router.push('/settings')}>
              Cai dat
            </Button>
          )}
          {!isSelf && (
            <Button loading={dangVote} type={user?.isVotedByMe ? 'primary' : 'default'} onClick={voteUser}>
              {user?.isVotedByMe ? 'Da vote' : 'Vote user'}
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3">
        {!posts.length && <Empty description="Chua co bai viet" />}
        {posts.map((post) => {
          const postId = post._id || post.id || '';
          const liked = !!post.isLikedByMe;
          const likes = post.likesCount ?? post.likes?.length ?? 0;

          return (
            <article key={postId} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <button type="button" onClick={() => router.push(`/post/${postId}`)} className="block w-full text-left">
                <h2 className="text-lg font-semibold text-gray-950">{post.title || 'Bai viet khong co tieu de'}</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">{post.content}</p>
              </button>
              {!!post.tags?.length && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Tag key={tag._id || tag.id || tag.name} color="blue" className="m-0">
                      #{tag.name || tag.slug}
                    </Tag>
                  ))}
                </div>
              )}
              <div className="mt-4 flex items-center gap-4 border-t border-gray-100 pt-3 text-sm text-gray-600">
                <button
                  type="button"
                  disabled={!!likingPost[postId]}
                  onClick={() => toggleLike(postId)}
                  className={`inline-flex items-center gap-2 rounded px-2 py-1 font-medium ${
                    liked ? 'text-red-600 hover:bg-red-50' : 'hover:bg-gray-50'
                  }`}
                >
                  {liked ? <HeartFilled /> : <HeartOutlined />}
                  {liked ? 'Da thich' : 'Thich'} ({likes})
                </button>
                <span className="inline-flex items-center gap-1">
                  <EyeOutlined />
                  {post.viewCount || 0} view
                </span>
                <span>{post.commentsCount || 0} comment</span>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

UserProfilePage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default UserProfilePage;
