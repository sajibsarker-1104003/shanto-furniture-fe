import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { MantineProvider, Modal, Text } from '@mantine/core';
import { NotificationsProvider } from '@mantine/notifications';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuth } from '@/redux/slices/AuthSlice';
import { setColorScheme } from '@/redux/slices/ThemeSlice';

const AppProvider = ({ customThemeConfig, Component, pageProps }: any) => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedTheme = localStorage.getItem('selectedTheme');
    if (storedTheme && (storedTheme === 'light' || storedTheme === 'dark')) {
      dispatch(setColorScheme(storedTheme));
    }
  }, []);

  const currentTheme = colorScheme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    let inactivityTimeout: NodeJS.Timeout;
    let alertTimeout: NodeJS.Timeout;

    const resetInactivityTimeout = (): void => {
      clearTimeout(inactivityTimeout);
      clearTimeout(alertTimeout);

      if (auth && auth.user) {
        alertTimeout = setTimeout(() => {
          setIsModalOpen(true);
          setTimeout(() => {
            setIsModalOpen(false);
          }, 59 * 1000);
        }, 4 * 60 * 1000);
      }

      inactivityTimeout = setTimeout(removeTokenFromLocalStorage, 20 * 60 * 1000);
    };

    const removeTokenFromLocalStorage = (): void => {
      dispatch(clearAuth());
      router.push('/login');
    };

    const handleUserActivity = (): void => {
      resetInactivityTimeout();
    };

    document.addEventListener('mousemove', handleUserActivity);
    document.addEventListener('keydown', handleUserActivity);

    resetInactivityTimeout();

    return () => {
      clearTimeout(inactivityTimeout);
      clearTimeout(alertTimeout);
      document.removeEventListener('mousemove', handleUserActivity);
      document.removeEventListener('keydown', handleUserActivity);
    };
  }, [auth]);

  return (
    <MantineProvider
      theme={{
        colorScheme: currentTheme,
        fontFamily: 'arial,sans-serif',
        defaultRadius: '0'
      }}
      withGlobalStyles
      withNormalizeCSS
    >
      <NotificationsProvider>
        <Modal opened={isModalOpen} onClose={() => setIsModalOpen(false)} title="Warning">
          <Text color="#fa5252" fz="sm" fw={500}>
            You will be logged out within a minute!
          </Text>
        </Modal>
        <Component {...pageProps} />
      </NotificationsProvider>
    </MantineProvider>
  );
};

export default AppProvider;
