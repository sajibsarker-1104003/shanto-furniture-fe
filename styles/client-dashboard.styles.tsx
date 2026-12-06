import React from 'react';
import styled from 'styled-components';
import { Box } from '@mantine/core';

import { COLOR_PALETTE } from '@/shared/constants';

const { blue } = COLOR_PALETTE;

export const StyledWelcomeBox = styled(Box)`
  color: gray;
  @media (max-width: 500px) {
    text-align: center;
  }
`;

export const StyledDarkModeWelcomeBox = styled(Box)`
  color: inherit;
  @media (max-width: 500px) {
    text-align: center;
  }
`;

export const StyledAuthName = styled(Box)`
  color: ${blue};
  display: inline;
  font-weight: bold;
`;

export const StyledDarkModeAuthName = styled(Box)`
  color: #44bdeb;
  display: inline;
  font-weight: bold;
`;


