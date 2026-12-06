
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import {
  AppShell,
  Navbar,
  Header,
  ScrollArea,
} from '@mantine/core';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';

import { Sidebar, CustomHeader } from './components';
import { AuthGuard } from '@/guards/AuthGuard';
import {
  StyledMainContainer,
} from '@/layouts/Layout.styles';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuth } from '@/redux/slices/AuthSlice';

import logo from '@/assets/risa-poltry-logo.jpg';

export const Layout = ({
  children,
  admin,
  both,
  pageAccess,
}: any) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [smallDevice, setSmallDevice] = useState(false);
  const [isOverflowYAuto, setIsOverflowYAuto] = useState(false);

  const auth = useAppSelector((state) => state.auth);

  const signOut = async () => {
    dispatch(clearAuth());
    router.push('/login');
  };

  useEffect(() => {
    const handleWindowResize = () => {
      setSmallDevice(window.innerWidth < 768);
      setIsOverflowYAuto(window.innerWidth <= 991);
    };

    handleWindowResize();

    window.addEventListener('resize', handleWindowResize);

    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  useEffect(() => {
    if (smallDevice) {
      setOpen(false);
    }
  }, [smallDevice]);

  return (
    <AuthGuard>
      <AppShell
        navbarOffsetBreakpoint="md"
        navbar={
          <Navbar width={{ base: 280 }} hidden={!open}>
            <Navbar.Section
              grow
              mt="md"
              component={ScrollArea}
            >
              <Sidebar pageAccess={pageAccess} />
            </Navbar.Section>
          </Navbar>
        }
        header={
          <Header height={80} p="xs" zIndex={102}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                gap: '16px',
              }}
            >
              <Image
                src={logo}
                alt="Risa Poltry Logo"
                width={150}
                height={55}
                priority
                style={{
                  objectFit: 'contain',
                  width: '150px',
                  height: '55px',
                  flexShrink: 0,
                }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <CustomHeader burgerAction={setOpen} />
              </div>
            </div>
          </Header>
        }
      >
        <motion.div
          key={router.route}
          initial="pageInitial"
          animate="pageAnimate"
          variants={{
            pageInitial: {
              opacity: 0,
            },
            pageAnimate: {
              opacity: 1,
              transition: {
                delay: 0.06,
              },
            },
          }}
        >
          <Head>
            <title>PoltryHub</title>
          </Head>

          <StyledMainContainer>
            {children}
          </StyledMainContainer>
        </motion.div>
      </AppShell>
    </AuthGuard>
  );
};
