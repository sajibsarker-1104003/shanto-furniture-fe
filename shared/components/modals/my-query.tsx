'use client';

import {
  Box,
  Title,
  ScrollArea,
  Text,
} from '@mantine/core';
import {
  StyledDrawer,
  StyledTextInput,
  StyledSelect,
  StyledTextarea,
} from '@/shared/components';
import { useAppSelector } from '@/redux/hooks';
import { useEffect, useState } from 'react';

interface MyQueryDrawerProps {
  opened: boolean;
  close: () => void;
  screenWidth: number;
   rowsData: any;
}

const drawerSize = (screenWidth: number): string => {
  return screenWidth <= 991 ? '100%' : 'calc(100% - 280px)';
};

export default function MyQueryDrawer({
  opened,
  close,
  screenWidth,
  rowsData
}: MyQueryDrawerProps) {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);


    const [formData, setFormData] = useState({
    title: '',
    message: '',
    category: '',
    attachment: ''
  });
  
  useEffect(() => {
    if (rowsData) {
      setFormData({
        title: rowsData.title || '',
        message: rowsData.message || '',
        category: rowsData.supportCategory?.name || '',
        attachment: rowsData.supportAttachment?.name || ''
      });
    }
  }, [rowsData]);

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
      <Title order={2} mb="md">My Query</Title>

      <Box>
         <StyledTextInput
        label="Title"
        placeholder="Your query title"
        value={formData.title}
    disabled
       />
      
      <StyledTextInput
        label="Category"
        placeholder="Your Ticket Category"
        value={[formData.category]}
      
       
      />

         <StyledSelect
          label="Status"
          placeholder="In Progress"
          data={['Open', 'In Progress', 'Closed']}
          disabled
          mt="md"
        />
      
      <StyledTextarea
        label="Message"
        placeholder="Your query message"
        value={formData.message}
        minRows={4}
        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
      />
      
              <StyledTextInput
                label="Attachments"
                placeholder="filename-1.ext"
                value={rowsData?.supportAttachment?.name || 'No attachment'}
                disabled
              />
      

     

   

        <Text mt="xl" mb={8} fw={600}>Messages</Text>
        <ScrollArea h={200} p="xs" style={{ border: '1px solid #ccc', borderRadius: 6 }}>
          <Text fz="sm" mb={8}>
            [2023-09-25 02:59 am, sami]:<br />
            Initial Message
          </Text>
          <Text fz="sm" mb={8}>
            [2023-09-25 03:00 am, sanju]:<br />
            Reply from staff
          </Text>
          <Text fz="sm" mb={8}>
            [2023-10-19 11:10 pm, sami]:<br />
            Reply from Customer
          </Text>
          <Text fz="sm">
            [2023-10-19 11:10 pm, sami]:<br />
            Uploaded Files: 1.ext, 2.ext
          </Text>
        </ScrollArea>
      </Box>
    </StyledDrawer>
  );
}
