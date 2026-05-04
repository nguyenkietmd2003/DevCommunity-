import { AdminLayout } from '@layouts/admin-layout';

function PostPage() {

  return (
    <>
    </>
  );
}

PostPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
export default PostPage;
