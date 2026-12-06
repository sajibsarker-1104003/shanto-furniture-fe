import { Box, Navbar, Header } from '@mantine/core';
import styled from 'styled-components';

export const StyledHeaderWrap = styled(Header)`
  @media (max-width: 991px) {
    border-bottom: 0px;
  }
`;

export const StyledMainContainer = styled(Box)`
  margin: 20px;

  @media (max-width: 768px) {
    margin: 32px 0px 0px 0px;
  }
`;

export const StyledSidebarProfileWrapper = styled(Box)`
  background: #f5fbff;
  @media (min-width: 768px) {
    display: none;
  }
`;
