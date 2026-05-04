import { useCallback, useEffect, useRef, useState } from 'react';
import cookie from 'react-cookies';
import { io, Socket } from 'socket.io-client';

import * as notificationApi from '@apis/notification';
import { upsertChatInboxItem } from 'src/utils/chatInbox';
import { IThongBao } from 'src/interface/notification';

const KHO_LUU_THONG_BAO = 'danh_sach_thong_bao';

const SOCKET_EVENTS = {
  connect: 'connect',
  disconnect: 'disconnect',
  connectError: 'connect_error',
  onlineUsers: 'user:online',
  onlineSummary: 'user:online-summary',
  getOnlineUsers: 'presence:get-online-users',
  notificationNew: 'notification:new',
};

const laySocketUrl = () => {
  const socketUrlCauHinh = process.env.SOCKET_URL;
  if (socketUrlCauHinh) return socketUrlCauHinh;

  const apiUrl = process.env.ENDPOINT;
  if (!apiUrl) return '';

  try {
    return new URL(apiUrl).origin;
  } catch (_error) {
    return apiUrl;
  }
};

const docThongBaoDaLuu = (): IThongBao[] => {
  if (typeof window === 'undefined') return [];

  try {
    const raw = localStorage.getItem(KHO_LUU_THONG_BAO);
    return raw ? JSON.parse(raw) : [];
  } catch (_error) {
    return [];
  }
};

const luuThongBao = (danhSachThongBao: IThongBao[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KHO_LUU_THONG_BAO, JSON.stringify(danhSachThongBao.slice(0, 50)));
};

const layIdThongBao = (thongBao: IThongBao) => thongBao.id || thongBao._id || '';

export function useThongBaoRealtime(duocPhepKetNoi = true) {
  const socketRef = useRef<Socket | null>(null);
  const [danhSachOnline, setDanhSachOnline] = useState<string[]>([]);
  const [soKetNoiOnline, setSoKetNoiOnline] = useState(0);
  const [danhSachThongBao, setDanhSachThongBao] = useState<IThongBao[]>([]);
  const [trangThaiKetNoi, setTrangThaiKetNoi] = useState<'idle' | 'connected' | 'disconnected' | 'error'>(
    'idle',
  );

  useEffect(() => {
    setDanhSachThongBao(docThongBaoDaLuu());
  }, []);

  useEffect(() => {
    if (!duocPhepKetNoi) return;

    let mounted = true;

    const taiThongBaoTuServer = async () => {
      try {
        const danhSachMoi = await notificationApi.getNotifications();
        if (!mounted) return;
        setDanhSachThongBao(danhSachMoi || []);
        luuThongBao(danhSachMoi || []);
      } catch (_error) {
        if (!mounted) return;
        setDanhSachThongBao(docThongBaoDaLuu());
      }
    };

    taiThongBaoTuServer();

    return () => {
      mounted = false;
    };
  }, [duocPhepKetNoi]);

  useEffect(() => {
    if (!duocPhepKetNoi) {
      setTrangThaiKetNoi('disconnected');
      setDanhSachOnline([]);
      setSoKetNoiOnline(0);
      return;
    }

    const socketUrl = laySocketUrl();
    const nguoiDungHienTaiId = `${cookie.load('user_id') || ''}`;
    const accessToken = `${cookie.load('access_token') || ''}`;

    if (!socketUrl || !accessToken || !nguoiDungHienTaiId) {
      setTrangThaiKetNoi('disconnected');
      setDanhSachOnline([]);
      setSoKetNoiOnline(0);
      return;
    }

    const socket = io(socketUrl, {
      transports: ['websocket'],
      autoConnect: true,
      auth: {
        token: accessToken,
        accessToken,
        userId: nguoiDungHienTaiId,
      },
      query: {
        userId: nguoiDungHienTaiId,
      },
    });

    socketRef.current = socket;

    const themThongBaoMoi = (thongBao: IThongBao) => {
      if (thongBao.loai === 'message' && thongBao.roomId) {
        upsertChatInboxItem(
          {
            _id: thongBao.nguoiGuiId,
            fullName: thongBao.nguoiGuiTen,
            username: thongBao.nguoiGuiTen,
          },
          thongBao.roomId,
          {
            id: thongBao.id,
            roomId: thongBao.roomId,
            senderId: thongBao.nguoiGuiId,
            senderName: thongBao.nguoiGuiTen,
            content: thongBao.noiDung,
            createdAt: thongBao.createdAt,
            isSelf: false,
          },
        );
      }

      setDanhSachThongBao((prev) => {
        const thongBaoId = layIdThongBao(thongBao);
        if (prev.some((item) => layIdThongBao(item) === thongBaoId)) return prev;

        const danhSachMoi = [{ ...thongBao, daDoc: false }, ...prev].slice(0, 50);
        luuThongBao(danhSachMoi);
        return danhSachMoi;
      });
    };

    socket.on(SOCKET_EVENTS.connect, () => {
      setTrangThaiKetNoi('connected');
      socket.emit(SOCKET_EVENTS.getOnlineUsers);
    });
    socket.on(SOCKET_EVENTS.disconnect, () => setTrangThaiKetNoi('disconnected'));
    socket.on(SOCKET_EVENTS.connectError, () => setTrangThaiKetNoi('error'));
    socket.on(SOCKET_EVENTS.onlineUsers, (userIds: string[]) => {
      const danhSachUserId = Array.isArray(userIds) ? userIds : [];
      setDanhSachOnline(danhSachUserId);
      setSoKetNoiOnline((prev) => prev || danhSachUserId.length);
    });
    socket.on(SOCKET_EVENTS.onlineSummary, (summary: { userIds?: string[]; totalConnections?: number }) => {
      const danhSachUserId = Array.isArray(summary?.userIds) ? summary.userIds : [];
      setDanhSachOnline(danhSachUserId);
      setSoKetNoiOnline(summary?.totalConnections || danhSachUserId.length);
    });
    socket.on(SOCKET_EVENTS.notificationNew, themThongBaoMoi);

    return () => {
      socket.off(SOCKET_EVENTS.connect);
      socket.off(SOCKET_EVENTS.disconnect);
      socket.off(SOCKET_EVENTS.connectError);
      socket.off(SOCKET_EVENTS.onlineUsers);
      socket.off(SOCKET_EVENTS.onlineSummary);
      socket.off(SOCKET_EVENTS.notificationNew, themThongBaoMoi);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [duocPhepKetNoi]);

  const danhDauDaDoc = useCallback((thongBaoId?: string) => {
    notificationApi.markNotificationRead(thongBaoId).catch(() => undefined);

    setDanhSachThongBao((prev) => {
      const danhSachMoi = prev.map((item) =>
        !thongBaoId || layIdThongBao(item) === thongBaoId ? { ...item, daDoc: true } : item,
      );
      luuThongBao(danhSachMoi);
      return danhSachMoi;
    });
  }, []);

  const xoaThongBao = useCallback((thongBaoId: string) => {
    notificationApi.deleteNotification(thongBaoId).catch(() => undefined);

    setDanhSachThongBao((prev) => {
      const danhSachMoi = prev.filter((item) => layIdThongBao(item) !== thongBaoId);
      luuThongBao(danhSachMoi);
      return danhSachMoi;
    });
  }, []);

  const soThongBaoChuaDoc = danhSachThongBao.filter((item) => !item.daDoc).length;

  return {
    danhSachOnline,
    soKetNoiOnline,
    danhSachThongBao,
    soThongBaoChuaDoc,
    trangThaiKetNoi,
    danhDauDaDoc,
    xoaThongBao,
  };
}
