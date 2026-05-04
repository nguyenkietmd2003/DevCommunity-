export type LoaiThongBao = 'message' | 'comment' | 'post' | 'system';

export interface IThongBao {
  id: string;
  _id?: string;
  loai: LoaiThongBao;
  tieuDe: string;
  noiDung: string;
  nguoiGuiId: string;
  nguoiGuiTen?: string;
  nguoiNhanId?: string;
  postId?: string;
  roomId?: string;
  createdAt: string;
  daDoc?: boolean;
}
