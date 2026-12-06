import { Box } from '@mantine/core';
import styled from 'styled-components';

export const StyledFilterBox = styled(Box)`
  padding: 10px;
  height: 200px;
  overflow-y: auto;

  scrollbar-width: thin;
  scrollbar-color: rgba(155, 155, 155, 0.7) transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: rgba(155, 155, 155, 0.7);
  }
`;
