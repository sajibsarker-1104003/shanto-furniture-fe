import styled from 'styled-components';
import { Box, BoxProps } from '@mantine/core';

interface StyledBorderedBoxProps extends BoxProps {
  colorScheme?: 'dark' | 'light' | undefined;
}

export const StyledBorderedBox = styled(Box)<StyledBorderedBoxProps>`
  border: ${(props) =>
    props.colorScheme === 'dark' ? '1px solid #ebecef45' : '1px solid #eaeaea'};
  padding: 5px;
`;

export const StyledDarkModeBorderedBox = styled(Box)`
  border: 1px solid #ebecef45;
  padding: 5px;
`;
