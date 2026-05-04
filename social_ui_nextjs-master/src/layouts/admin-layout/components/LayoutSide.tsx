import React, { useState } from 'react';
import { Avatar, Empty } from 'antd';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import cookie from 'react-cookies';

import { useChatInbox } from '@hooks/useChatInbox';
import { IChatUser } from 'src/interface/chat';
import { IThongBao } from 'src/interface/notification';
import { authActions } from '@store/action';

type PopupType = 'notify' | 'message' | 'account' | null;

interface IProps {
  onOpenChat?: (user: IChatUser) => void;
  thongBaoRealtime?: {
    danhSachOnline: string[];
    soKetNoiOnline: number;
    danhSachThongBao: IThongBao[];
    soThongBaoChuaDoc: number;
    trangThaiKetNoi: 'idle' | 'connected' | 'disconnected' | 'error';
    danhDauDaDoc: (thongBaoId?: string) => void;
    xoaThongBao: (thongBaoId: string) => void;
  };
}

const nhanLoaiThongBao = (loai: IThongBao['loai']) => {
  if (loai === 'message') return 'Tin nhan';
  if (loai === 'comment') return 'Binh luan';
  if (loai === 'system') return 'He thong';
  return 'Bai viet';
};

export default function Header({ onOpenChat, thongBaoRealtime }: IProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [activePopup, setActivePopup] = useState<PopupType>(null);
  const { items: chatItems, unreadCount } = useChatInbox();
  const danhSachOnline = thongBaoRealtime?.danhSachOnline || [];
  const soKetNoiOnline = thongBaoRealtime?.soKetNoiOnline || 0;
  const danhSachThongBao = thongBaoRealtime?.danhSachThongBao || [];
  const soThongBaoChuaDoc = thongBaoRealtime?.soThongBaoChuaDoc || 0;
  const trangThaiKetNoi = thongBaoRealtime?.trangThaiKetNoi || 'idle';

  const togglePopup = (type: PopupType) => {
    setActivePopup((prev) => (prev === type ? null : type));
  };

  const moTrangCaNhan = () => {
    const userId = cookie.load('user_id');
    if (userId) router.push(`/user/${userId}`);
    setActivePopup(null);
  };

  const dangXuat = () => {
    dispatch(authActions.logoutUser() as any);
    setActivePopup(null);
    router.push('/login');
  };

  return (
    <header className="h-14 w-full bg-white shadow">
      <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="shrink-0 text-xl font-bold text-blue-600">LOGO</div>

        <div className="flex min-w-0 flex-1 justify-center">
          <input
            type="text"
            placeholder="Tim kiem..."
            className="w-full max-w-md rounded-full bg-gray-100 px-4 py-2 outline-none"
          />
        </div>

        <div className="flex shrink-0 items-center gap-3">
        <div className="relative">
          <button
            onClick={() => togglePopup('message')}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gray-200"
          >
            <span>Chat</span>
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-red-500 px-1 text-[10px] leading-[18px] text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {activePopup === 'message' && (
            <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg bg-white p-3 shadow-lg">
              <div className="mb-2 font-semibold">Tin nhan</div>

              {chatItems.length ? (
                <div className="max-h-80 space-y-3 overflow-auto">
                  {chatItems.map((item) => (
                    <button
                      key={item.roomId}
                      type="button"
                      onClick={() => {
                        onOpenChat?.({
                          _id: item.peerId,
                          roomId: item.roomId,
                          fullName: item.peerName,
                          username: item.peerName,
                          avatar: item.peerAvatar,
                        });
                        setActivePopup(null);
                      }}
                      className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-gray-50"
                    >
                      <div className="relative">
                        <Avatar src={item.peerAvatar}>{item.peerName.slice(0, 1).toUpperCase()}</Avatar>
                        {danhSachOnline.includes(item.peerId) && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <div className="truncate text-sm font-medium text-gray-900">{item.peerName}</div>
                          {danhSachOnline.includes(item.peerId) && (
                            <span className="rounded-full bg-green-50 px-2 py-[1px] text-[10px] text-green-700">
                              Online
                            </span>
                          )}
                        </div>
                        <div className="truncate text-xs text-gray-600">{item.lastMessage}</div>
                        <div className="mt-1 text-[11px] text-gray-400">
                          {new Date(item.lastMessageAt).toLocaleString()}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <Empty description="Chua co cuoc tro chuyen nao" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              togglePopup('notify');
              thongBaoRealtime?.danhDauDaDoc();
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gray-200"
          >
            <span>Bell</span>
            {soThongBaoChuaDoc > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-red-500 px-1 text-[10px] leading-[18px] text-white">
                {soThongBaoChuaDoc}
              </span>
            )}
          </button>

          {activePopup === 'notify' && (
            <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg bg-white p-3 shadow-lg">
              <div className="mb-2 flex items-center justify-between">
                <div className="font-semibold">Thong bao</div>
                <div className="text-xs text-gray-500">
                  {danhSachOnline.length} user / {soKetNoiOnline} ket noi - {trangThaiKetNoi}
                </div>
              </div>

              {danhSachThongBao.length ? (
                <div className="max-h-80 space-y-2 overflow-auto">
                  {danhSachThongBao.map((thongBao) => (
                    <div
                      key={thongBao.id || thongBao._id}
                      className={`rounded-lg px-3 py-2 text-sm ${
                        thongBao.daDoc ? 'bg-white' : 'bg-blue-50'
                      }`}
                    >
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-blue-600">
                            {nhanLoaiThongBao(thongBao.loai)}
                          </div>
                          <div className="truncate font-medium text-gray-900">{thongBao.tieuDe}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => thongBaoRealtime?.xoaThongBao(thongBao.id || thongBao._id || '')}
                          className="text-xs text-gray-400 hover:text-red-500"
                        >
                          Xoa
                        </button>
                      </div>
                      <div className="line-clamp-2 text-xs text-gray-600">
                        {thongBao.nguoiGuiTen ? `${thongBao.nguoiGuiTen}: ` : ''}
                        {thongBao.noiDung}
                      </div>
                      <div className="mt-1 text-[11px] text-gray-400">
                        {new Date(thongBao.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty description="Chua co thong bao nao" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => togglePopup('account')}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-300"
          >
            <span>Me</span>
          </button>

          {activePopup === 'account' && (
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg bg-white p-3 shadow-lg">
              <button type="button" onClick={moTrangCaNhan} className="block w-full rounded p-2 text-left text-sm hover:bg-gray-100">
                Trang ca nhan
              </button>
              <button type="button" onClick={() => router.push('/settings')} className="block w-full rounded p-2 text-left text-sm hover:bg-gray-100">
                Cai dat
              </button>
              <button type="button" onClick={dangXuat} className="block w-full rounded p-2 text-left text-sm text-red-500 hover:bg-gray-100">
                Dang xuat
              </button>
            </div>
          )}
        </div>
        </div>
      </div>
    </header>
  );
}
