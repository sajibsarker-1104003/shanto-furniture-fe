import {
  IconActivity,
  IconAdjustments,
  IconBuildingWarehouse,
  IconChartPie2,
  IconClipboardData,
  IconDashboard,
  IconFileInfo,
  IconHome,
  IconInfoSquareRounded,
  IconLayoutDashboard,
  IconLayoutGridAdd,
  IconNotification,
  IconPlaylistAdd,
  IconPlaylistX,
  IconSettings2,
  IconTable,
  IconTerminal2,
  IconToggleLeft,
  IconUserCheck,
  IconUserPlus,
  IconUsers,
  IconArticle,
  IconId,
  IconShieldCheck,
  IconFile3d,
  IconFileAnalytics,
  IconLayersDifference,
  IconFileSearch,
  IconFileUpload,
  IconList,
  IconUser,
  IconSettings,
  IconListDetails,
  IconInfoCircle,
  IconAugmentedReality,
  IconDoorEnter,
  IconVectorTriangle,
  IconRipple,
  IconDirections,
  IconFileInvoice,
  IconFileDollar
} from '@tabler/icons';

export interface MenuType {
  title: string;
  link: string;
  icon: React.ReactNode;
  access?: string;
}

export const profileMenu: MenuType[] = [


];

export const adminMenu: MenuType[] = [
    {
    title: 'Menu',
    link: '/admin/menu',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
      {
    title: 'Dashboard',
    link: '/admin',
    icon: <IconDashboard size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },

  {
    title: 'Seller Entry',
    link: '/admin/seller',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
    {
    title: 'Product Entry',
    link: '/admin/product',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
    {
    title: 'Indoor  Entry',
    link: '/admin/purchase',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
      {
    title: 'Party  Entry',
    link: '/admin/party',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
      {
    title: 'Expense  Entry',
    link: '/admin/expense',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
      {
    title: 'Sales Entry',
    link: '/admin/sales',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },
        {
    title: 'Sales  Entry(Shanzid)',
    link: '/admin/sales2',
    icon: <IconPlaylistAdd size={20} stroke={1.5} style={{ marginBottom: '-4px' }} />,
    access: 'user_profile'
  },

];






