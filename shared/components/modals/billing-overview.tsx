import {
  Box,
  Title,
  Text,
  Divider,
  Flex,
  Tooltip,
  ActionIcon,
} from '@mantine/core';
import {
    CustomDatatable,
  StyledDrawer,
  StyledTextInput,
} from '@/shared/components';
import { IconDownload } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useAppSelector } from '@/redux/hooks';
import { useState } from 'react';


interface MyDrawerProps {
  opened: boolean;
  close: () => void;
  screenWidth: number;
}

const drawerSize = (screenWidth: number): string => {
  return screenWidth <= 991 ? '100%' : 'calc(100% - 280px)';
};

export default function MyDrawer({
  opened,
  close,
  screenWidth,
}: MyDrawerProps) {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);


  const companyData = {
    name: 'Company 1',
    plan: 'Pro',
    billingState: 'Active',
    nextPaymentDate: '2025-10-01',
    amountDue: '46.62',
    paymentMethod: 'VISA 3471',
  };

  // Dummy invoice data
  const invoiceData = [
    { date: '2024-12-25', invoiceNo: 'INV-3495', amount: 46.62, status: 'Paid' },
    { date: '2024-11-01', invoiceNo: 'INV-2957', amount: 73.26, status: 'Refunded' },
    { date: '2024-10-15', invoiceNo: 'INV-8539', amount: 100.0, status: 'Pending' },
    { date: '2024-09-30', invoiceNo: 'INV-7348', amount: 100.0, status: 'Paid' },
    { date: '2024-08-12', invoiceNo: 'INV-2395', amount: 100.0, status: 'Overdue' },
  ];

  return (
    <StyledDrawer
      size={drawerSize(screenWidth)}
      opened={opened}
      onClose={close}
      position="right"
      transitionDuration={600}
      transitionTimingFunction="ease"
      padding="xl"
      withCloseButton={false}
    >
      <Box>
        <Title order={2} mb="md">
          Company Billing Overview
        </Title>

        <StyledTextInput
          label="Company Name"
  
          value={companyData.name}
          readOnly
        />

        <StyledTextInput
          label="Plan"

          value={companyData.plan}
          readOnly
        />

        <StyledTextInput
          label="Billing State"
     
          value={companyData.billingState}
          readOnly
        />

        <StyledTextInput
          label="Next Payment Date"

          value={dayjs(companyData.nextPaymentDate).format('MMM DD, YYYY')}
          readOnly
        />

        <StyledTextInput
          label="Amount Due"

          value={`$${companyData.amountDue}`}
          readOnly
        />

        <StyledTextInput
          label="Payment Method"
          description="This is the label text"
          value={companyData.paymentMethod}
          readOnly
        />



        <Title order={4} mb="sm">
          Invoice History
        </Title>

        <CustomDatatable
          pageSize={5}
          tableData={invoiceData}
          columns={[
            {
              accessor: 'date',
              label: 'Date',
              format: (date: string) => dayjs(date).format('MMM DD, YYYY'),
            },
            { accessor: 'invoiceNo', label: 'Invoice No.' },
            {
              accessor: 'amount',
              label: 'Amount',
              render: (row: any) => `$${row.amount.toFixed(2)}`,
            },
            { accessor: 'status', label: 'Status' },
            {
              accessor: 'action',
        
              render: () => (
                <Tooltip label="Download" withArrow>
                  <ActionIcon variant="transparent">
                    <IconDownload />
                  </ActionIcon>
                </Tooltip>
              ),
            },
          ]}
          tableContent="This table will show necessary data regarding payments."
          tableName="Invoice History"
        />
      </Box>
    </StyledDrawer>
  );
}
