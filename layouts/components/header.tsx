
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Flex,
  Box,
  Burger,
  Group,
  Tooltip,
  Title,
  Divider,
  Image,
} from '@mantine/core';
import { IconLogout } from '@tabler/icons';

import { HeaderMenuConstants } from './header.constants';
import { clearAuth } from '@/redux/slices/AuthSlice';
import {
  fetchOriginalIdAsync,
  setModuleScheme,
} from '@/redux/slices/ModuleSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

import {
  StyledBurgerContainer,
  StyledLogoAndBurgerWrapper,
  StyledLogoWrapper,
} from './header.styles';

import logo from '@/assets/risa-poltry-logo.jpg';

export const Header = ({ burgerAction }: any) => {
  const [burgerOpened, setBurgerOpened] = useState(false);
  const [screenWidth, setScreenWidth] = useState(0);

  const dispatch = useAppDispatch();
  const router = useRouter();
  const { pathname } = router;

  const auth = useAppSelector((state) => state.auth);

  const segments = pathname.split('/');

  const currentModule = HeaderMenuConstants.find(
    (item) => item.module === segments[1]
  );

  const signOut = async () => {
    dispatch(clearAuth());
    await router.push('/login');
  };

  const burgerClicked = () => {
    const nextState = !burgerOpened;

    burgerAction(nextState);
    setBurgerOpened(nextState);
  };

  useEffect(() => {
    const updateScreenWidth = () => {
      setScreenWidth(window.innerWidth);
    };

    updateScreenWidth();

    window.addEventListener('resize', updateScreenWidth);

    return () => {
      window.removeEventListener('resize', updateScreenWidth);
    };
  }, []);

  useEffect(() => {
    const storedModule = localStorage.getItem('currentModule');

    if (
      auth.user &&
      storedModule &&
      (storedModule === 'enterprise' || storedModule === 'project')
    ) {
      dispatch(setModuleScheme(storedModule as any));
      dispatch(fetchOriginalIdAsync(storedModule as any));
    }
  }, [auth.user, dispatch]);

  return (
    <>
      {/* Main desktop and mobile header */}
      <Flex
        justify="space-between"
        align="center"
        h="100%"
        p="10px"
        sx={{ minWidth: 0 }}
      >
        <StyledLogoAndBurgerWrapper>
          <Flex gap={12} align="center">
            {/* Company logo */}
            <StyledLogoWrapper>
              <Link href="/" aria-label="PoltryHub home">
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: screenWidth < 480 ? 120 : 150,
                    height: 55,
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                >
                  <Image
                    src={logo.src}
                    alt="Risa Poltry Logo"
                    width={50}
                    height={30}
                    fit="contain"
                    withPlaceholder={false}
                    sx={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                    }}
                  />
                </Box>
              </Link>
            </StyledLogoWrapper>

            {/* Desktop divider and application name */}
            {screenWidth > 767 && (
              <>
                <Box
                  sx={{
                    width: 1,
                    height: 40,
                    backgroundColor: '#a9a6a64a',
                    marginLeft: 4,
                    flexShrink: 0,
                  }}
                />

                <Title
                  order={3}
                  sx={{
                    marginLeft: 4,
                    whiteSpace: 'nowrap',
                  }}
                >
                  PoltryHub
                </Title>
              </>
            )}
          </Flex>
        </StyledLogoAndBurgerWrapper>

        {/* Logout button */}
        <Box sx={{ flexShrink: 0 }}>
          <Tooltip label="Logout" withArrow>
            <Box>
              <IconLogout
                size={20}
                stroke={1.5}
                color="#a9a6a6"
                style={{ cursor: 'pointer' }}
                onClick={signOut}
              />
            </Box>
          </Tooltip>
        </Box>
      </Flex>

      {/* Mobile navigation */}
      {screenWidth < 768 && (
        <Box sx={{ backgroundColor: 'white' }}>
          <Group spacing="xs" pt={8} pb={4} mx={8}>
            <StyledBurgerContainer>
              <Burger
                color={burgerOpened ? '#228be6' : 'black'}
                size={20}
                opened={burgerOpened}
                onClick={burgerClicked}
              />
            </StyledBurgerContainer>

            <Title
              order={4}
              color={burgerOpened ? 'blue' : 'black'}
            >
              {currentModule?.title}
            </Title>
          </Group>

          <Divider mx={8} sx={{ width: '208px' }} />
        </Box>
      )}
    </>
  );
};
