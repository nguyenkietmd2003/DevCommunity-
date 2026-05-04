import store from '@store/index';
import { ConfigProvider } from 'antd';
import { NextPage } from 'next';
import { AppProps } from 'next/app';
import Head from 'next/head';
import { ReactElement, ReactNode } from 'react';
import { Provider } from 'react-redux';
import Alert from 'react-s-alert';


import '@resources/css/main.scss';
import 'react-s-alert/dist/s-alert-css-effects/scale.css';
import 'react-s-alert/dist/s-alert-css-effects/slide.css';
import 'react-s-alert/dist/s-alert-default.css';
import { ModalController } from '@components/shared/modal/ModalController';


type Props = AppProps & {
  Component: NextPage & {
    getLayout?: (page: ReactElement) => ReactNode;
  };
};

function App({ Component, pageProps }: Props) {
  const getLayout = Component.getLayout || ((page) => page);

  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />
      </Head>
      <main>
        <Provider store={store}>
          <Alert stack={{limit: 3}}/>
          <ModalController/>
          <ConfigProvider>{getLayout(<Component {...pageProps} />)}</ConfigProvider>
        </Provider>
      </main>
    </>
  );
}

export default App;
