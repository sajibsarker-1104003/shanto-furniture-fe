import React from 'react';
import styled from 'styled-components';
import { Box, Button, Grid, Menu, Text } from '@mantine/core';

import { COLOR_PALETTE } from '@/shared/constants';

const { blue, lightHoverBlue, darkGray } = COLOR_PALETTE;

export const StyledLogoAndBurgerWrapper = styled(Box)`
  display: flex;
  column-gap: 10px;
  align-items: center;
`;
export const StyledLogoWrapper = styled(Box)`
  font-weight: bolder;
  letter-spacing: 0.5px;
  font-size: 40px;
  color: ${blue};
  text-transform: uppercase;
  a {
    text-decoration: none;
    color: ${blue};
  }
  @media (max-width: 768px) {
    font-size: 30px;
  }
`;

export const StyledProfileWrapper = styled(Box)`
  cursor: pointer;
  color: ${darkGray};
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  @media (max-width: 768px) {
    display: none;
  }
`;

export const StyledBurgerContainer = styled(Box)`
  @media (min-width: 968px) {
    display: none;
  }
`;

export const StyledHeaderLink = styled.a`
  text-decoration: none;
  color: black;
`;

export const StyledHeaderButton = styled(Button)`
  color: black;
  font-weight: 400;
  font-size: 18px;
  &:hover {
    background-color: #cbd7e4;
  }
  border-radius: 8px;
`;

export const StyledMenu = styled(Menu)`
  background-color: #f1f3f5;
  justify-content: space-between;
  margin-left: 8px;
`;

export const StyledLink = styled.a`
  text-decoration: none;
  color: black;
  display: block;
  padding: 15px 20px;
`;

export const StyledWaffleModuleLink = styled(Grid.Col)`
  width: 100%;
  padding: 24px 20px 24px 20px;
  cursor: pointer;

  &:hover {
    background: ${lightHoverBlue};
    color: ${blue};

    & svg {
      color: ${blue};
    }

    & div {
      color: ${blue};
    }
  }
`;

export const StyledDarkModeWaffleModuleLink = styled(Grid.Col)`
  width: 100%;
  padding: 24px 20px 24px 20px;
  cursor: pointer;

  &:hover {
    background: #4481eb15;
    color: #44bdeb;

    & svg {
      color: #44bdeb;
    }

    & div {
      color: #44bdeb;
    }
  }
`;
