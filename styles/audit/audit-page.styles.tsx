import styled from 'styled-components';
import { Checkbox, Modal } from '@mantine/core';

export const StyledDownloadZipModal = styled(Modal)`
  .mantine-Modal-title {
    font-weight: 700;
    font-size: 24px;
    margin-top: 6px;
  }

  svg {
    height: 20px;
    width: 20px;
  }
`;

export const StyledDownloadFileCheck = styled(Checkbox.Group)`
  .mantine-CheckboxGroup-label {
    color: #868e96;
    font-size: 15px;
  }

  svg {
    height: 12px;
    width: 12px;
  }
`;
