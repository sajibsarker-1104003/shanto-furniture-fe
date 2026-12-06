import { useEffect, useState } from 'react';
import Head from 'next/head';
import { AppShell, Navbar, Header, NavLink, Divider, ScrollArea } from '@mantine/core';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';

import { Sidebar, CustomHeader, SidebarHr } from './components';
import { AuthGuard } from '@/guards/AuthGuard';
import {
  StyledHeaderWrap,
  StyledMainContainer,
  StyledSidebarProfileWrapper
} from '@/layouts/Layout.styles';
import { IconLogout, IconSettings, IconUsers } from '@tabler/icons';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuth } from '@/redux/slices/AuthSlice';

export const LayoutHr = ({ children, admin, both, pageAccess }: any) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [smallDevice, setSmallDevice] = useState(false);
  const [isOverflowYAuto, setIsOverflowYAuto] = useState(false);
  const auth = useAppSelector((state) => state.auth);
  const { pathname } = useRouter();

  const myProfile = async () => {
    router.push('/profile');
  };

  const myAccountSettings = async () => {
    router.push('/account-settings');
  };

  const signOut = async () => {
    dispatch(clearAuth());
    router.push('/login');
  };

  useEffect(() => {
    const handleWindowResize = () => {
      setSmallDevice(window.innerWidth < 768);
      setIsOverflowYAuto(window.innerWidth <= 991);
    };
    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  });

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
            <Navbar.Section grow mt="md" component={ScrollArea}>
              <SidebarHr pageAccess={pageAccess} />
            </Navbar.Section>
          </Navbar>
        }
        header={
          <StyledHeaderWrap height={80} p="xs" zIndex={102}>
            <CustomHeader burgerAction={setOpen} />
          </StyledHeaderWrap>
        }
      >
        <motion.div
          key={router.route}
          initial="pageInitial"
          animate="pageAnimate"
          variants={{
            pageInitial: {
              opacity: 0
            },
            pageAnimate: {
              opacity: 1,
              transition: {
                delay: 0.06
              }
            }
          }}
        >
          <Head>
            <title>PoltryHub</title>
          </Head>
          <StyledMainContainer>{children}</StyledMainContainer>
        </motion.div>
      </AppShell>
    </AuthGuard>
  );
};
