import { ObjectId } from 'mongodb';

import { Notifications } from 'model/notification';
import { Server as AppServer } from 'server';
import { getUserSocketIds } from 'socket/stores/online.store';

export type LoaiThongBao = 'message' | 'comment' | 'post' | 'system';

export type DuLieuTaoThongBao = {
  loai: LoaiThongBao;
  tieuDe: string;
  noiDung: string;
  nguoiGuiId: string;
  nguoiGuiTen?: string;
  postId?: string;
  roomId?: string;
};

const chuanHoaId = (value: unknown) => {
  if (!value) return '';
  if (value instanceof ObjectId) return value.toString();
  return `${value}`;
};

const taoPayloadSocket = (thongBao: Notifications, nguoiGuiTen?: string) => ({
  id: thongBao._id?.toString() || '',
  _id: thongBao._id?.toString() || '',
  loai: thongBao.loai,
  tieuDe: thongBao.tieuDe,
  noiDung: thongBao.noiDung,
  nguoiNhanId: thongBao.nguoiNhanId.toString(),
  nguoiGuiId: thongBao.nguoiGuiId.toString(),
  nguoiGuiTen,
  postId: thongBao.postId?.toString(),
  roomId: thongBao.roomId?.toString(),
  daDoc: thongBao.daDoc,
  createdAt: thongBao.createdAt?.toISOString() || new Date().toISOString(),
});

const emitThongBaoChoNguoiDungOnline = (
  server: AppServer,
  nguoiNhanId: string,
  thongBao: Notifications,
  nguoiGuiTen?: string,
) => {
  const io = server.getSocketServer();
  if (!io) return;

  getUserSocketIds(nguoiNhanId).forEach((socketId) => {
    io.to(socketId).emit('notification:new', taoPayloadSocket(thongBao, nguoiGuiTen));
  });
};

export const taoVaGuiThongBaoChoNguoiDung = async (
  server: AppServer,
  nguoiNhanId: string,
  data: DuLieuTaoThongBao,
) => {
  if (!nguoiNhanId || nguoiNhanId === data.nguoiGuiId) return null;

  const thongBao = await server.getStore().notification().createOne(
    new Notifications({
      nguoiNhanId: new ObjectId(nguoiNhanId),
      nguoiGuiId: new ObjectId(data.nguoiGuiId),
      loai: data.loai,
      tieuDe: data.tieuDe,
      noiDung: data.noiDung,
      daDoc: false,
      postId: data.postId ? new ObjectId(data.postId) : undefined,
      roomId: data.roomId ? new ObjectId(data.roomId) : undefined,
    }),
  );

  emitThongBaoChoNguoiDungOnline(server, nguoiNhanId, thongBao, data.nguoiGuiTen);
  return thongBao;
};

export const taoVaGuiThongBaoChoNhieuNguoiDung = async (
  server: AppServer,
  danhSachNguoiNhanId: Array<string | ObjectId>,
  data: DuLieuTaoThongBao,
) => {
  const danhSachDaGui = new Set<string>();

  await Promise.all(
    danhSachNguoiNhanId.map((idNguoiNhan) => {
      const nguoiNhanId = chuanHoaId(idNguoiNhan);
      if (!nguoiNhanId || danhSachDaGui.has(nguoiNhanId) || nguoiNhanId === data.nguoiGuiId) {
        return Promise.resolve(null);
      }

      danhSachDaGui.add(nguoiNhanId);
      return taoVaGuiThongBaoChoNguoiDung(server, nguoiNhanId, data);
    }),
  );
};

export const taoVaPhatThongBaoBaiVietMoi = async (
  server: AppServer,
  data: DuLieuTaoThongBao,
) => {
  const danhSachNguoiDungId = await server.getStore().user().getAllIds();
  await taoVaGuiThongBaoChoNhieuNguoiDung(server, danhSachNguoiDungId, data);
};
