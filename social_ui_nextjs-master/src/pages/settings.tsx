import { Button } from 'antd';
import { useRouter } from 'next/router';

import { AdminLayout } from '@layouts/admin-layout';

function SettingsPage() {
  const router = useRouter();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-gray-950">Cai dat</h1>
      <p className="mt-2 text-sm text-gray-600">Trang cai dat tai khoan.</p>
      <Button className="mt-4" onClick={() => router.back()}>
        Quay lai
      </Button>
    </div>
  );
}

SettingsPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default SettingsPage;
