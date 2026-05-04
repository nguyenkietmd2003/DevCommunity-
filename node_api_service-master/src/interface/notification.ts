import { ObjectId } from 'mongodb';

export type LoaiThongBao = 'message' | 'comment' | 'post' | 'system';

export interface INotification {
  _id?: ObjectId;
  nguoiNhanId: ObjectId;
  nguoiGuiId: ObjectId;
  loai: LoaiThongBao;
  tieuDe: string;
  noiDung: string;
  daDoc: boolean;
  postId?: ObjectId;
  roomId?: ObjectId;
  createdAt?: Date;
  readAt?: Date;
}
