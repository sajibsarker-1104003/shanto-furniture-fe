import { Box, Container, Button as MantineButton, Paper, Text } from '@mantine/core';
import styled from 'styled-components';

export const StyledPaper = styled(Paper)`
  text-align: center;
`;

export const StyledContainer = styled(Container)`
  min-height: 85vh;
  max-width: 100vw;
  display: flex;
  box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;
  align-items: center;
  justify-content: center;
  overflow: auto;
`;

export const StyledText2 = styled(Text)`
  color: grey;
  font-size: 20px;
  text-align: center;
`;

export const StyledText3 = styled(Text)`
  color: #228be6;
  font-weight: 600;
  font-size: 26px;
  text-align: center;
`;

export const StyledText4 = styled(Text)`
  margin-top: 15px;
  font-size: 18px;
  text-align: center;
`;

export const StyledBox2 = styled(Box)`
  margin: 25px;
`;

export const StyledBox3 = styled(Box)`
  margin: 20px;
  max-height: 143px;
  max-width: 427px;
`;

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
};

export const StyledButton2 = styled(MantineButton)<ButtonProps>`
  margin-top: 20px;
`;
