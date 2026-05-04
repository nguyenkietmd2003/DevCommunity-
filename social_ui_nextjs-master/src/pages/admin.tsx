import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import {
  BarChartOutlined,
  BellOutlined,
  DeleteOutlined,
  FileTextOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Button, Form, Input, message, Popconfirm, Segmented, Space, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { adminApi, postApi, tagApi } from '@apis/index';
import { IAdminChartPoint, IAdminDashboard, IAdminUser } from '@apis/admin';
import { useThongBaoRealtime } from '@hooks/useThongBaoRealtime';
import { IDataPost, IPostTag } from 'src/interface/post';

type KhoangOnline = 'day' | 'week';

const emptyDashboard: IAdminDashboard = {
  summary: {
    usersCount: 0,
    postsCount: 0,
    onlineUsersCount: 0,
    onlineConnectionsCount: 0,
  },
  users: [],
  posts: [],
  online: {
    currentUserIds: [],
    totalUsers: 0,
    totalConnections: 0,
    daily: [],
    weekly: [],
  },
};

const layTenNguoiDung = (user: IAdminUser) => user.fullName || user.username || user.email || user._id;

const layPostId = (post: IDataPost) => post._id || post.id || '';

function MiniBarChart({ data }: { data: IAdminChartPoint[] }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="h-64 w-full rounded-lg border border-gray-200 bg-white px-4 py-3">
      <div className="flex h-48 items-end gap-2">
        {data.map((item) => (
          <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <div
              className="rounded-t bg-blue-600 transition-all"
              style={{ height: `${Math.max(4, (item.value / maxValue) * 100)}%` }}
              title={`${item.label}: ${item.value}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-3 grid text-[11px] text-gray-500" style={{ gridTemplateColumns: `repeat(${data.length || 1}, minmax(0, 1fr))` }}>
        {data.map((item) => (
          <div key={item.label} className="truncate text-center">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<IAdminDashboard>(emptyDashboard);
  const [dangTai, setDangTai] = useState(false);
  const [dangGuiThongBao, setDangGuiThongBao] = useState(false);
  const [tuKhoaUser, setTuKhoaUser] = useState('');
  const [sapXepUser, setSapXepUser] = useState<'createdAt' | 'voteDesc' | 'voteAsc'>('createdAt');
  const [tuKhoaPost, setTuKhoaPost] = useState('');
  const [tagDangChon, setTagDangChon] = useState('');
  const [tagMoi, setTagMoi] = useState('');
  const [danhSachTag, setDanhSachTag] = useState<IPostTag[]>([]);
  const [khoangOnline, setKhoangOnline] = useState<KhoangOnline>('day');
  const [form] = Form.useForm();
  const realtime = useThongBaoRealtime(true);

  const taiDashboard = async () => {
    setDangTai(true);
    try {
      const [response, tags] = await Promise.all([adminApi.getDashboard(), tagApi.getTags()]);
      setDashboard(response || emptyDashboard);
      setDanhSachTag(tags || []);
    } catch (_error) {
      message.error('Khong tai duoc du lieu admin');
    } finally {
      setDangTai(false);
    }
  };

  useEffect(() => {
    taiDashboard();
  }, []);

  useEffect(() => {
    setDashboard((prev) => ({
      ...prev,
      summary: {
        ...prev.summary,
        onlineUsersCount: realtime.danhSachOnline.length || prev.summary.onlineUsersCount,
        onlineConnectionsCount: realtime.soKetNoiOnline || prev.summary.onlineConnectionsCount,
      },
      online: {
        ...prev.online,
        currentUserIds: realtime.danhSachOnline.length ? realtime.danhSachOnline : prev.online.currentUserIds,
        totalUsers: realtime.danhSachOnline.length || prev.online.totalUsers,
        totalConnections: realtime.soKetNoiOnline || prev.online.totalConnections,
      },
      users: prev.users.map((user) => ({
        ...user,
        isOnline: realtime.danhSachOnline.length
          ? realtime.danhSachOnline.includes(user._id)
          : user.isOnline,
      })),
    }));
  }, [realtime.danhSachOnline, realtime.soKetNoiOnline]);

  const users = useMemo(() => {
    const keyword = tuKhoaUser.trim().toLowerCase();
    const filtered = !keyword
      ? dashboard.users
      : dashboard.users.filter((user) =>
          [user.username, user.fullName, user.email, user._id].some((value) =>
            `${value || ''}`.toLowerCase().includes(keyword),
          ),
        );

    return [...filtered].sort((a, b) => {
      if (sapXepUser === 'voteDesc') return (b.voteCount || 0) - (a.voteCount || 0);
      if (sapXepUser === 'voteAsc') return (a.voteCount || 0) - (b.voteCount || 0);
      return 0;
    });
  }, [dashboard.users, sapXepUser, tuKhoaUser]);

  const posts = useMemo(() => {
    const keyword = tuKhoaPost.trim().toLowerCase();
    const selectedTag = tagDangChon.trim();

    return dashboard.posts.filter((post) => {
      const matchKeyword =
        !keyword ||
        [post.title, post.content, post.author?.username, post.author?.email, post.authorId].some((value) =>
          `${value || ''}`.toLowerCase().includes(keyword),
        );
      const matchTag =
        !selectedTag ||
        (post.tags || []).some((tag) => (tag._id || tag.id || tag.name || tag.slug) === selectedTag);

      return matchKeyword && matchTag;
    });
  }, [dashboard.posts, tagDangChon, tuKhoaPost]);

  const chartData = khoangOnline === 'day' ? dashboard.online.daily : dashboard.online.weekly;

  const xoaBaiViet = async (postId: string) => {
    if (!postId) return;

    try {
      await postApi.deletePost(postId);
      setDashboard((prev) => ({
        ...prev,
        summary: {
          ...prev.summary,
          postsCount: Math.max(0, prev.summary.postsCount - 1),
        },
        posts: prev.posts.filter((post) => layPostId(post) !== postId),
      }));
      message.success('Da xoa bai viet');
    } catch (_error) {
      message.error('Khong xoa duoc bai viet');
    }
  };

  const guiThongBao = async (values: { tieuDe: string; noiDung: string }) => {
    setDangGuiThongBao(true);
    try {
      const response = await adminApi.broadcastNotification(values);
      form.resetFields();
      message.success(`Da gui thong bao den ${response.sentCount} nguoi dung`);
    } catch (_error) {
      message.error('Khong gui duoc thong bao');
    } finally {
      setDangGuiThongBao(false);
    }
  };

  const themTagAdmin = async () => {
    const name = tagMoi.trim();
    if (!name) return;

    try {
      const tag = await tagApi.createTag({ name });
      setDanhSachTag((prev) => {
        if (prev.some((item) => (item._id || item.id || item.name) === (tag._id || tag.id || tag.name))) {
          return prev;
        }
        return [...prev, tag].sort((a, b) => `${a.name || ''}`.localeCompare(`${b.name || ''}`));
      });
      setTagMoi('');
      message.success('Da them tag');
    } catch (_error) {
      message.error('Khong them duoc tag');
    }
  };

  const userColumns: ColumnsType<IAdminUser> = [
    {
      title: 'Nguoi dung',
      dataIndex: 'username',
      render: (_value, record) => (
        <div>
          <div className="font-medium text-gray-950">{layTenNguoiDung(record)}</div>
          <div className="text-xs text-gray-500">{record.email || 'Chua co email'}</div>
        </div>
      ),
    },
    {
      title: 'Trang thai',
      dataIndex: 'isOnline',
      width: 130,
      render: (isOnline) => <Tag color={isOnline ? 'green' : 'default'}>{isOnline ? 'Online' : 'Offline'}</Tag>,
    },
    {
      title: 'Vote',
      dataIndex: 'voteCount',
      width: 100,
      render: (value) => value || 0,
    },
    {
      title: 'Ngay tao',
      dataIndex: 'createdAt',
      width: 180,
      render: (value) => (value ? new Date(value).toLocaleString() : '-'),
    },
  ];

  const postColumns: ColumnsType<IDataPost> = [
    {
      title: 'Bai viet',
      dataIndex: 'title',
      render: (_value, record) => (
        <div className="max-w-xl">
          <div className="font-medium text-gray-950">{record.title || 'Khong co tieu de'}</div>
          <div className="line-clamp-2 text-sm text-gray-500">{record.content}</div>
        </div>
      ),
    },
    {
      title: 'Tac gia',
      dataIndex: 'authorId',
      width: 190,
      render: (_value, record) => record.author?.username || record.author?.email || record.authorId || '-',
    },
    {
      title: 'Tuong tac',
      width: 140,
      render: (_value, record) => `${record.likesCount ?? record.likes?.length ?? 0} like`,
    },
    {
      title: '',
      width: 84,
      render: (_value, record) => (
        <Popconfirm title="Xoa bai viet nay?" okText="Xoa" cancelText="Huy" onConfirm={() => xoaBaiViet(layPostId(record))}>
          <Button danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 text-gray-950">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div>
            <h1 className="text-2xl font-semibold">Admin</h1>
            <div className="text-sm text-gray-500">Quan ly nguoi dung, bai viet va thong bao he thong</div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => router.push('/admin/posts')}>Quan ly bai viet</Button>
            <Button icon={<ReloadOutlined />} loading={dangTai} onClick={taiDashboard}>
              Tai lai
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-5">
        <section className="grid gap-3 md:grid-cols-4">
          {[
            { label: 'Nguoi dung', value: dashboard.summary.usersCount, icon: <UserOutlined /> },
            { label: 'Bai viet', value: dashboard.summary.postsCount, icon: <FileTextOutlined /> },
            { label: 'Online', value: dashboard.summary.onlineUsersCount, icon: <TeamOutlined /> },
            { label: 'Ket noi', value: dashboard.summary.onlineConnectionsCount, icon: <BarChartOutlined /> },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between text-gray-500">
                <span className="text-sm">{item.label}</span>
                {item.icon}
              </div>
              <div className="mt-2 text-3xl font-semibold">{item.value}</div>
            </div>
          ))}
        </section>

        <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Nguoi dung online</h2>
                <div className="text-sm text-gray-500">Thong ke theo ngay hoac 7 ngay gan nhat</div>
              </div>
              <Segmented
                value={khoangOnline}
                onChange={(value) => setKhoangOnline(value as KhoangOnline)}
                options={[
                  { label: 'Hom nay', value: 'day' },
                  { label: '7 ngay', value: 'week' },
                ]}
              />
            </div>
            <MiniBarChart data={chartData} />
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center gap-2">
              <BellOutlined className="text-blue-600" />
              <h2 className="text-lg font-semibold">Thong bao tat ca user</h2>
            </div>
            <Form form={form} layout="vertical" onFinish={guiThongBao}>
              <Form.Item name="tieuDe" label="Tieu de" rules={[{ required: true, message: 'Nhap tieu de' }]}>
                <Input maxLength={120} />
              </Form.Item>
              <Form.Item name="noiDung" label="Noi dung" rules={[{ required: true, message: 'Nhap noi dung' }]}>
                <Input.TextArea rows={5} maxLength={500} />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={dangGuiThongBao} block>
                Gui thong bao
              </Button>
            </Form>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Quan ly user</h2>
              <Space>
                <select
                  value={sapXepUser}
                  onChange={(event) => setSapXepUser(event.target.value as 'createdAt' | 'voteDesc' | 'voteAsc')}
                  className="h-8 rounded border border-gray-300 px-2 text-sm"
                >
                  <option value="createdAt">Moi nhat</option>
                  <option value="voteDesc">Vote nhieu nhat</option>
                  <option value="voteAsc">Vote it nhat</option>
                </select>
                <Input.Search className="w-72" allowClear placeholder="Tim user" onChange={(event) => setTuKhoaUser(event.target.value)} />
              </Space>
            </div>
            <Table rowKey={(record) => record._id} columns={userColumns} dataSource={users} loading={dangTai} pagination={{ pageSize: 6 }} />
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Quan ly post</h2>
              <Space>
                <select
                  value={tagDangChon}
                  onChange={(event) => setTagDangChon(event.target.value)}
                  className="h-8 rounded border border-gray-300 px-2 text-sm"
                >
                  <option value="">Tat ca tag</option>
                  {danhSachTag.map((tag) => (
                    <option key={tag._id || tag.id || tag.name} value={tag._id || tag.id || tag.name}>
                      #{tag.name}
                    </option>
                  ))}
                </select>
                <Input.Search className="w-72" allowClear placeholder="Tim bai viet" onChange={(event) => setTuKhoaPost(event.target.value)} />
              </Space>
            </div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Input
                className="w-72"
                value={tagMoi}
                onChange={(event) => setTagMoi(event.target.value)}
                onPressEnter={themTagAdmin}
                placeholder="Admin them tag moi"
              />
              <Button onClick={themTagAdmin}>Them tag</Button>
            </div>
            <Table rowKey={(record) => layPostId(record)} columns={postColumns} dataSource={posts} loading={dangTai} pagination={{ pageSize: 6 }} />
          </div>
        </section>
      </main>
    </div>
  );
}
