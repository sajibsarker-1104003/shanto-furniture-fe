import type { AppProps } from 'next/app';
import { Provider } from 'react-redux';

import { store } from '@/redux/store';
import { AppProvider } from '@/components/appProvider';
import { customThemeConfig } from '@/config';
import { GoogleOAuthProvider } from '@react-oauth/google';
const clientId = '741294725154-1i3auvub6sgn9jhhnhfftm2pjegup93i.apps.googleusercontent.com';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={clientId}>
        <AppProvider
          customThemeConfig={customThemeConfig}
          Component={Component}
          pageProps={pageProps}
        />
      </GoogleOAuthProvider>
    </Provider>
  );
}

export default MyApp;
