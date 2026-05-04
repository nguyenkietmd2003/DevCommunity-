import { useEffect, useMemo, useState } from 'react';
import { Button, Input, message, Popconfirm, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DeleteOutlined, ReloadOutlined } from '@ant-design/icons';

import { postApi, tagApi } from '@apis/index';
import { IDataPost, IPostTag } from 'src/interface/post';

type SortValue = 'createdAt-desc' | 'viewCount-desc' | 'viewCount-asc' | 'likesCount-desc' | 'likesCount-asc';

const layPostId = (post: IDataPost) => post._id || post.id || '';

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<IDataPost[]>([]);
  const [tags, setTags] = useState<IPostTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [tagId, setTagId] = useState('');
  const [sort, setSort] = useState<SortValue>('createdAt-desc');

  const sortConfig = useMemo(() => {
    const [sortBy, sortOrder] = sort.split('-') as ['createdAt' | 'likesCount' | 'viewCount', 'asc' | 'desc'];
    return { sortBy, sortOrder };
  }, [sort]);

  const taiDuLieu = async () => {
    setLoading(true);
    try {
      const [postResponse, tagResponse] = await Promise.all([
        postApi.getlist({
          keyword,
          tagId,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
        }),
        tagApi.getTags(),
      ]);
      setPosts(postResponse || []);
      setTags(tagResponse || []);
    } catch (_error) {
      message.error('Khong tai duoc danh sach bai viet');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    taiDuLieu();
  }, [tagId, sort]);

  const xoaBaiViet = async (postId: string) => {
    try {
      await postApi.deletePost(postId);
      setPosts((prev) => prev.filter((post) => layPostId(post) !== postId));
      message.success('Da xoa bai viet');
    } catch (_error) {
      message.error('Khong xoa duoc bai viet');
    }
  };

  const columns: ColumnsType<IDataPost> = [
    {
      title: 'Bai viet',
      dataIndex: 'title',
      render: (_value, record) => (
        <div className="max-w-2xl">
          <div className="font-medium text-gray-950">{record.title || 'Khong co tieu de'}</div>
          <div className="line-clamp-2 text-sm text-gray-500">{record.content}</div>
          {!!record.tags?.length && (
            <div className="mt-2 flex flex-wrap gap-1">
              {record.tags.map((tag) => (
                <Tag key={tag._id || tag.id || tag.name} className="m-0">
                  #{tag.name || tag.slug}
                </Tag>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Tac gia',
      width: 190,
      render: (_value, record) => record.author?.username || record.author?.email || record.authorId || '-',
    },
    {
      title: 'Luot xem',
      dataIndex: 'viewCount',
      width: 120,
      render: (value) => value || 0,
    },
    {
      title: 'Like',
      dataIndex: 'likesCount',
      width: 100,
      render: (_value, record) => record.likesCount ?? record.likes?.length ?? 0,
    },
    {
      title: '',
      width: 80,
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
            <h1 className="text-2xl font-semibold">Quan ly bai viet</h1>
            <div className="text-sm text-gray-500">Loc theo tag, tieu de, luot xem va luot like</div>
          </div>
          <Button icon={<ReloadOutlined />} loading={loading} onClick={taiDuLieu}>
            Tai lai
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-5 py-5">
        <section className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
          <Input.Search
            className="w-80"
            allowClear
            placeholder="Search tag, title, noi dung"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onSearch={taiDuLieu}
          />
          <Select
            className="w-56"
            value={tagId}
            onChange={setTagId}
            options={[
              { label: 'Tat ca tag', value: '' },
              ...tags.map((tag) => ({ label: `#${tag.name}`, value: tag._id || tag.id || tag.name })),
            ]}
          />
          <Select
            className="w-64"
            value={sort}
            onChange={setSort}
            options={[
              { label: 'Moi nhat', value: 'createdAt-desc' },
              { label: 'Luot xem nhieu nhat', value: 'viewCount-desc' },
              { label: 'Luot xem it nhat', value: 'viewCount-asc' },
              { label: 'Like nhieu nhat', value: 'likesCount-desc' },
              { label: 'Like it nhat', value: 'likesCount-asc' },
            ]}
          />
          <Button type="primary" onClick={taiDuLieu}>
            Loc
          </Button>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <Table rowKey={(record) => layPostId(record)} columns={columns} dataSource={posts} loading={loading} pagination={{ pageSize: 10 }} />
        </section>
      </main>
    </div>
  );
}
