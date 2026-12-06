import {
  IconNumber1,
  IconNumber2,
  IconNumber3,
  IconNumber4,
  IconNumber5,
  IconNumber6,
  IconNumber7,
  IconNumber8
} from '@tabler/icons';
import React from 'react';

export const riskStatusSwitches = [
  {
    name: 'initiated',
    themeIcon: <IconNumber1 size={16} color="black" />,
    label: 'Initiated',
    open: true
  },
  {
    name: 'in_execution',
    themeIcon: <IconNumber2 size={16} color="black" />,
    label: 'In execution',
    open: true
  },
  {
    name: 'resolved',
    themeIcon: <IconNumber3 size={16} color="black" />,
    label: 'Resolved',
    open: true
  },
  {
    name: 'blocked',
    themeIcon: <IconNumber4 size={16} color="black" />,
    label: 'Blocked',
    open: true
  },
  {
    name: 'cancelled',
    themeIcon: <IconNumber5 size={16} color="black" />,
    label: 'Cancelled',
    open: true
  }
];

export const riskEventSwitches = [
  {
    name: 'issue',
    themeIcon: <IconNumber1 size={16} color="black" />,
    label: 'Total number of issues',
    open: true
  },
  {
    name: 'risk',
    themeIcon: <IconNumber2 size={16} color="black" />,
    label: 'Total number of risks',
    open: true
  }
];

export const riskApprovalStatusSwitches = [
  {
    name: 'draft',
    themeIcon: <IconNumber1 size={16} color="black" />,
    label: 'Total number of risks in draft',
    open: true
  },
  {
    name: 'in_queue',
    themeIcon: <IconNumber1 size={16} color="black" />,
    label: 'Total number of risks in queue',
    open: true
  },
  {
    name: 'requested_changes',
    themeIcon: <IconNumber2 size={16} color="black" />,
    label: 'Total number of risks requested for change',
    open: true
  },
  {
    name: 'approved',
    themeIcon: <IconNumber3 size={16} color="black" />,
    label: 'Total number of risks approved',
    open: true
  },
  {
    name: 'rejected',
    themeIcon: <IconNumber4 size={16} color="black" />,
    label: 'Total number of risks rejected',
    open: true
  }
];

export const generalInformationSwitches = [
  {
    name: 'totalRisk',
    themeIcon: <IconNumber1 size={16} color="black" />,
    label: 'Total number of risks',
    open: true
  },
  {
    name: 'recentlyAdded',
    themeIcon: <IconNumber2 size={16} color="black" />,
    label: 'Recently added risks',
    open: true
  },
  {
    name: 'resolutionRatePerMonth',
    themeIcon: <IconNumber4 size={16} color="black" />,
    label: 'Resolution rate per month',
    open: true
  }
];
