import { AdminLayout } from '@layouts/admin-layout';
import PostDetailPage from '@features/post-detail/container/PostDetailPage';

function PostDetailRoute() {
  return <PostDetailPage />;
}

PostDetailRoute.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default PostDetailRoute;
