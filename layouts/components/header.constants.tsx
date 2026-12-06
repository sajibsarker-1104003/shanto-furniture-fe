import { IconDashboard, IconBuildingSkyscraper, IconTableExport, IconNeedleThread, IconSeeding, IconUsers, IconHeartRateMonitor, IconBuildingStore } from '@tabler/icons';

export const HeaderMenuConstants = [
  {
    title: 'Enterprise Risk',
    info: 'Management (ERM)',
    link: '/enterprise',
    icon: <IconBuildingSkyscraper size={24} stroke={1.5} />,
    module: 'enterprise'
  },
  {
    title: 'Project Risk',
    info: 'Management (PRM)',
    link: '/project',
    icon: <IconTableExport size={24} stroke={1.5} />,
    module: 'project'
  },
  {
    title: 'Garments Risk',
    info: 'Management (GRM)',
    link: '/garments',
    icon: <IconNeedleThread size={24} stroke={1.5} />,
    module: 'garments'
  },
  {
    title: 'Environment Risk',
    info: 'Management (EnvRM)',
    link: '/environment',
    icon: <IconSeeding size={24} stroke={1.5} />,
    module: 'environment'
  },
  {
    title: 'Cyber Security Risk',
    info: 'Management (CSRM)',
    link: '/cyber-security',
    icon: <IconSeeding size={24} stroke={1.5} />,
    module: 'cyber security'
  },
  {
    title: 'HRM Risk',
    info: 'Management (HRM)',
    link: '/hrm',
    icon: <IconUsers size={24} stroke={1.5} />,
    module: 'hrm'
  },
  {
    title: 'Health Risk',
    info: 'Management (HeRM)',
    link: '/health',
    icon: <IconHeartRateMonitor size={24} stroke={1.5} />,
    module: 'health'
  },
  {
    title: 'Vendor Risk',
    info: 'Management (VRM)',
    link: '/vendor',
    icon: <IconBuildingStore size={24} stroke={1.5} />,
    module: 'vendor'
  },
  {
    title: 'Admin Module',
    info: 'Features',
    link: '/admin/dashboard',
    icon: <IconDashboard size={24} stroke={1.5} />,
    module: 'admin'
  }
];
