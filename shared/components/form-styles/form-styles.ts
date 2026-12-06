import {
  Drawer,
  MultiSelect,
  NumberInput,
  PasswordInput,
  Select,
  TextInput,
  Textarea
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import styled from 'styled-components';

export const StyledTextInput = styled(TextInput)`
  margin-bottom: 16px;
  .mantine-TextInput-label {
    margin-bottom: 8px;
  }
`;

export const StyledTextarea = styled(Textarea)`
  margin-bottom: 16px;
  .mantine-Textarea-label {
    margin-bottom: 8px;
  }
`;

export const StyledNumberInput = styled(NumberInput)`
  margin-bottom: 16px;
  .mantine-NumberInput-label {
    margin-bottom: 8px;
  }
`;

export const StyledSelect = styled(Select)`
  margin-bottom: 16px;
  .mantine-Select-label {
    margin-bottom: 8px;
  }
`;

export const StyledPasswordInput = styled(PasswordInput)`
  margin-bottom: 16px;
  .mantine-PasswordInput-label {
    margin-bottom: 8px;
  }
`;

export const StyledDatePicker = styled(DatePicker)`
  margin-bottom: 16px;
  .mantine-DatePicker-label {
    margin-bottom: 8px;
  }
`;

export const StyledDrawer = styled(Drawer)`
  overflow-y: scroll;
  .mantine-Drawer-title {
    font-weight: 500;
  }
`;

export const StyledLabel = styled.label`
  -webkit-tap-highlight-color: transparent;
  color: #868e96;
  font-size: inherit;
  line-height: 1.55;
  text-decoration: none;
  margin-bottom: 16px;
`;

export const StyledMultiSelect = styled(MultiSelect)`
  margin: 0px 0px 10px 0px;
  & .mantine-MultiSelect-label {
    margin-bottom: 8px;
  }
  & .mantine-MultiSelect-placeholder {
    color: black;
  }
`;
