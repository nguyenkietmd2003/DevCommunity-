import Login from '@features/authentication/container/Login';
import { AdminLayout } from '@layouts/admin-layout';

function LoginPage() {
  return <Login />;
}

LoginPage.getLayout = function getLayout(page) {
  return <AdminLayout isAuth={false}>{page}</AdminLayout>;
};

export default LoginPage;
