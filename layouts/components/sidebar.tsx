import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box, Divider, Title } from '@mantine/core';
import { useAppSelector } from '@/redux/hooks';
import {
  MenuType,
  profileMenu
} from 'layouts/components/sidebar-constants';
import { StyledSidebarLink, StyledSidebarLinkWrapper } from './sidebar.styles';
import { IconBook } from '@tabler/icons';

// Define the type for your module keys
type ModuleKeys = 'admin' | 'enterprise' | 'project';

const moduleMenus: Record<ModuleKeys, MenuType[]> = {
  admin: profileMenu,
  enterprise: profileMenu,
  project: profileMenu
};

export const Sidebar = ({ pageAccess }: any) => {
  const { pathname } = useRouter();
  const [screenWidth, setScreenWidth] = useState<number>(0);

  const auth = useAppSelector((state) => state.auth);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  // Only run this effect on the client
  useEffect(() => {
    setScreenWidth(window.innerWidth);

    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const currentModule = getProductNameFromLocalStorage(
    'currentModule'
  )?.toLowerCase() as ModuleKeys | null;

  // Filter the menu based on page access
  const filterMenuByAccess = (menuItems: MenuType[]) => {
    return menuItems.filter((item) => {
      // Check if pageAccess is defined and is an array
      if (!pageAccess || !Array.isArray(pageAccess)) {
        return true; // Allow all items if pageAccess is undefined
      }
      return !item.access || pageAccess.includes(item.access);
    });
  };

  const renderMenu = (menuTitle: string, menuItems: MenuType[]) => {
    const filteredMenuItems = filterMenuByAccess(menuItems);

    return (
      <Box>
        {screenWidth > 767 && (
          <>
            <Title
              order={4}
              color={colorScheme === 'dark' ? '#44bdeb' : 'blue'}
              sx={{ paddingLeft: '20px', marginTop: '25px', marginBottom: '16px' }}
            >
              {menuTitle}
            </Title>
            <Divider sx={{ width: '78%', marginLeft: '20px' }} my="sm" />
          </>
        )}

        {auth.user &&
          filteredMenuItems.map(({ title, link, icon }, index) => (
            <Box key={index} sx={{ overflow: 'auto' }}>
              <StyledSidebarLinkWrapper>
                <Link href={link} passHref legacyBehavior>
                  <StyledSidebarLink
                    style={{ paddingLeft: '20px' }}
                    // Exact matching for active state
                    active={pathname === link ? 'true' : 'false'}
                    mode={colorScheme}
                  >
                    {icon}&nbsp;{title}
                  </StyledSidebarLink>
                </Link>
              </StyledSidebarLinkWrapper>
            </Box>
          ))}

        <Box sx={{ overflow: 'auto' }}>
          <StyledSidebarLinkWrapper>

          </StyledSidebarLinkWrapper>
        </Box>
      </Box>
    );
  };

  return (
    <Box mt={screenWidth < 768 ? 32 : 0}>
      {currentModule && moduleMenus[currentModule]
        ? renderMenu(
            currentModule.charAt(0).toUpperCase() + currentModule.slice(1),
            moduleMenus[currentModule]
          )
        : renderMenu('My Profile', profileMenu)}
    </Box>
  );
};

const getProductNameFromLocalStorage = (key: string): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(key);
  }
  return null;
};
