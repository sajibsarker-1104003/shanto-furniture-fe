import React from 'react';
import { StyledDrawer, StyledTextInput, StyledTextarea } from '@/shared/components';

interface Props {
  opened: boolean;
  onClose: () => void;
  screenWidth: number;
  selectedRow?: {
    userName: string;
    email: string;
    usageDays: number;
    totalDue: number;
  };
}

const drawerSize = (screenWidth: number): string => {
  return screenWidth <= 991 ? '100%' : 'calc(100% - 280px)';
};

const UserInfoDrawer: React.FC<Props> = ({ opened, onClose, screenWidth, selectedRow }) => {
  return (
    <StyledDrawer
      opened={opened}
      onClose={onClose}
      title="User Billing Details"
      position="right"
      size={drawerSize(screenWidth)}
      transitionDuration={600}
      transitionTimingFunction="ease"
      padding="xl"
    >
      {selectedRow ? (
        <>
          <StyledTextInput label="User Name" value={selectedRow.userName} readOnly />
          <StyledTextInput label="Email" value={selectedRow.email} readOnly />
          <StyledTextInput label="Usage (Days)" value={String(selectedRow.usageDays)} readOnly />
          <StyledTextInput
            label="Total Due on Next Billing"
            value={selectedRow?.totalDue !== undefined ? `$${selectedRow.totalDue.toFixed(2)}` : ''}
            readOnly
          />

          <StyledTextarea label="Notes" placeholder="Add any billing notes here..." />
        </>
      ) : (
        <p>No user selected</p>
      )}
    </StyledDrawer>
  );
};

export default UserInfoDrawer;
