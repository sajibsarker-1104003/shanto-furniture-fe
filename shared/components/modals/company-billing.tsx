import React from 'react';
import { Button, Grid, Group } from '@mantine/core';
import {
  StyledDrawer,
  StyledSelect,
  StyledMultiSelect,
  StyledTextarea,
  StyledTextInput,
  StyledDatePicker
} from '@/shared/components';

interface Props {
  opened: boolean;
  onClose: () => void;
  screenWidth: number;
}

const CompanyBillingDrawer = ({ opened, onClose, screenWidth }: Props) => {
  const drawerSize = (screenWidth: number): string => {
    return screenWidth <= 991 ? '100%' : 'calc(100% - 280px)';
  };

  return (
    <StyledDrawer
      opened={opened}
      onClose={onClose}
      title="Edit Company Information"
      position="right"
      size={drawerSize(screenWidth)}
      transitionDuration={600}
      transitionTimingFunction="ease"
      padding="xl"
    >
      <form className="flex flex-col gap-4">
        <StyledTextInput label="Company Name *" placeholder="Enter company name" />
        <StyledSelect
          label="Country *"
          placeholder="Select country"
          data={['Bangladesh', 'USA', 'UK']}
        />

        <Grid>
          <Grid.Col span={6}>
            {' '}
            <StyledTextInput label="Contact First Name" placeholder="Enter first name" />
          </Grid.Col>

          <Grid.Col span={6}>
            {' '}
            <StyledTextInput label="Contact Last Name" placeholder="Enter last name" />
          </Grid.Col>
        </Grid>

        <StyledTextInput label="Contact Email Address" placeholder="Enter email" />
        <StyledTextInput label="Contact Phone Number" placeholder="Enter phone number" />
        <StyledTextarea label="Billing Address" placeholder="Enter billing address" />
        <StyledSelect
          label="Billing State"
          placeholder="Select billing state"
          data={['Completed', 'Incomplete']}
        />

        {/* Renewal date */}
        <StyledDatePicker label="Renewal Date" placeholder="Pick renewal date" />
        <StyledSelect
          label="Subscription Plan"
          placeholder="Select plan"
          data={['Pro', 'Enterprise']}
        />
        <StyledSelect label="Product" placeholder="Select Product" data={['PRM', 'ERM']} />
        <StyledMultiSelect
          label="Module(s)"
          placeholder="Select modules"
          data={['ERM', 'PRM', 'Compliance', 'CRM (Contract)', 'TPRM']}
        />

        <Group position="left" mt="md">
          <Button type="submit">Save</Button>
        </Group>
      </form>
    </StyledDrawer>
  );
};

export default CompanyBillingDrawer;
