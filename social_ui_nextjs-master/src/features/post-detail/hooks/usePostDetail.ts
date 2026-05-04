import { useEffect, useState } from 'react';

import { commentApi, postApi } from '@apis/index';
import { IDataComment } from 'src/interface/comment';
import { IDataPost } from 'src/interface/post';

export function usePostDetail(postId?: string) {
  const [baiViet, setBaiViet] = useState<IDataPost | null>(null);
  const [danhSachBinhLuan, setDanhSachBinhLuan] = useState<IDataComment[]>([]);
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    if (!postId) return;

    let mounted = true;

    const taiChiTietBaiViet = async () => {
      setDangTai(true);
      setLoi('');

      try {
        const [postResponse, commentResponse] = await Promise.all([
          postApi.getDetail(postId),
          commentApi.getComments(postId),
        ]);

        if (!mounted) return;
        setBaiViet(postResponse || null);
        setDanhSachBinhLuan(commentResponse || []);
      } catch (error: any) {
        if (!mounted) return;
        setLoi(error?.message || 'Khong tai duoc bai viet');
      } finally {
        if (mounted) setDangTai(false);
      }
    };

    taiChiTietBaiViet();

    return () => {
      mounted = false;
    };
  }, [postId]);

  return {
    baiViet,
    setBaiViet,
    danhSachBinhLuan,
    setDanhSachBinhLuan,
    dangTai,
    loi,
  };
}
