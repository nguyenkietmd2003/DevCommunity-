import { INotification, LoaiThongBao } from 'interface/notification';
import { ObjectId } from 'mongodb';

export class Notifications implements INotification {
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

  constructor(data: INotification) {
    this._id = data._id;
    this.nguoiNhanId = data.nguoiNhanId;
    this.nguoiGuiId = data.nguoiGuiId;
    this.loai = data.loai;
    this.tieuDe = data.tieuDe;
    this.noiDung = data.noiDung;
    this.daDoc = data.daDoc;
    this.postId = data.postId;
    this.roomId = data.roomId;
    this.createdAt = data.createdAt;
    this.readAt = data.readAt;
  }

  static async sequelize(data: any) {
    return new Notifications(data);
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
    if (this.daDoc === undefined) this.daDoc = false;
  }

  preUpdate() {
    delete this._id;
    delete this.createdAt;
  }
}
