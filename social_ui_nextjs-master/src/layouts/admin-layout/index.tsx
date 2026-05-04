import { ReactNode, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Header from './components/LayoutSide';
import cookie from 'react-cookies';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '@store/auth/auth.slice';
import LoadingFlip from '@components/loading/LoadingFlip';
import { authActions } from '@store/action';
import { IChatUser } from 'src/interface/chat';
import { useThongBaoRealtime } from '@hooks/useThongBaoRealtime';

const ChatRoomModal = dynamic(() => import('@features/home/container/ChatRoomModal'), {
  ssr: false,
});

type props = {
  children: ReactNode;
  isAuth?: boolean;
};

export const AdminLayout = ({ children, isAuth = true }: props) => {
  const dispatch = useDispatch();
  const { push, pathname } = useRouter();
  const { authLogin, loadingAuth } = useSelector(authSelector);
  const [_preloadStart, set_preloadStart] = useState(true);
  const [selectedChatUser, setSelectedChatUser] = useState<IChatUser | null>(null);
  const accessToken = cookie.load('access_token');
  const refreshToken = cookie.load('refresh_token');
  const thongBaoRealtime = useThongBaoRealtime(!!authLogin || !!accessToken || !!refreshToken);

  //

  //fake UI
  useEffect(() => {
    const timer = setTimeout(() => {
      set_preloadStart(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (refreshToken || accessToken) {
      dispatch(authActions.authenticate());
    } else if (isAuth) {
      push('/login');
    }
  }, [accessToken, refreshToken, dispatch, isAuth, push]);

  useEffect(() => {
    if (authLogin && ['/login'].includes(pathname)) {
      push('/');
    }
  }, [authLogin, pathname, push]);
  
  if (_preloadStart || loadingAuth) {
    return (
      <div className="relative">
        <LoadingFlip />
      </div>
    );
  }
  if (!isAuth) {
    return (
      <div className="relative min-h-screen bg-gray-100">
        <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          {children}
        </div>
        <ChatRoomModal
          open={!!selectedChatUser}
          author={selectedChatUser}
          onClose={() => setSelectedChatUser(null)}
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-gray-100">
      <Header onOpenChat={setSelectedChatUser} thongBaoRealtime={thongBaoRealtime} />

      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          {!_preloadStart && children}
        </div>
      </main>

      <ChatRoomModal
        open={!!selectedChatUser}
        author={selectedChatUser}
        onClose={() => setSelectedChatUser(null)}
      />
    </div>
  );
};
