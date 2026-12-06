import React from 'react';
import styled from 'styled-components';

import { COLOR_PALETTE } from '@/shared/constants';
import { Accordion, Flex } from '@mantine/core';

const { blue, darkGray, lightHoverBlue } = COLOR_PALETTE;

export const StyledSidebarLink = styled.a<{ active: any, mode: string }>`
  text-decoration: none;
  display: block;
  padding: 15px 20px;
  color: ${({ active, mode }) =>
    active === 'true'
      ? mode === 'dark'
        ? '#44bdeb'
        : blue
      : mode === 'dark'
      ? 'inherit'
      : darkGray};
  cursor: pointer;

  &:hover {
    background: ${({ mode }) => (mode === 'dark' ? '#4481eb15' : lightHoverBlue)};
    color: ${({ mode }) => (mode === 'dark' ? '#44bdeb' : blue)};
  }
`;

export const StyledDarkModeSidebarLink = styled.a<{ active: any }>`
  text-decoration: none;
  display: block;
  padding: 15px 20px;
  color: ${({ active }) => (active === 'true' ? '#44bdeb' : 'inherit')};

  &:hover {
    background: #4481eb15;
    color: #44bdeb;
  }
`;

export const StyledSidebarLinkProductOption = styled.a<{ active: string }>`
  text-decoration: none;
  display: block;
  padding: 15px 20px;
  color: ${({ active }) => (active === 'true' ? blue : darkGray)};

  &:hover {
    background: ${lightHoverBlue};
    color: ${blue};
  }
`;

export const StyledDarkModeSidebarLinkProductOption = styled.a<{ active: string }>`
  text-decoration: none;
  display: block;
  padding: 15px 20px;
  color: ${({ active }) => (active === 'true' ? '#44bdeb' : 'inherit')};

  &:hover {
    background: #4481eb15;
    color: #44bdeb;
  }
`;

export const StyledSidebarCollapseFlex = styled(Flex)<{ active: any, mode: string }>`
  text-decoration: none;
  padding: 15px 20px;

  background: ${({ active, mode }) =>
    mode === 'dark'
      ? active === 'true'
        ? '#4481eb15'
      : 'transparent'
        : active === 'true'
      ? lightHoverBlue
      : 'transparent'};

  color: ${({ active, mode }) =>
    active === 'true'
      ? mode === 'dark'
        ? '#44bdeb'
        : blue
      : mode === 'dark'
      ? 'inherit'
      : darkGray};
  cursor: pointer;

  &:hover {
    background: ${({ mode }) => (mode === 'dark' ? '#4481eb15' : lightHoverBlue)};
    color: ${({ mode }) => (mode === 'dark' ? '#44bdeb' : blue)};
  }
`;

export const StyledSidebarAccordion = styled(Accordion)<{ active: string }>`
  .mantine-1ojf3fg[data-active] {
    background-color: transparent;
  }
  .mantine-5pjb6j[data-active] {
    background-color: transparent;
  }
  .mantine-Accordion-item {
    padding-top: 2px;
    padding-left: 8px;
    padding-right: 36px;
  }
  .mantine-Accordion-label {
    font-weight: 700;
    color: ${({ active }) => (active === 'true' ? blue : darkGray)};
  }
  .mantine-Accordion-content {
    margin: 0;
    padding: 0;
  }
`;

export const StyledSidebarLinkWrapper = styled.div``;
