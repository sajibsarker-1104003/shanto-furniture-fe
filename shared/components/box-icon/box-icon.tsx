import styled from 'styled-components';
import { Box } from '@mantine/core';

export const StyledBoxIcon = styled(Box)<{ bgcolor: string }>`
  height: 12px;
  width: 40px;
  border: 1px solid black;
  background: ${({ bgcolor }) => bgcolor};
`;
