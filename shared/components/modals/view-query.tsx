'use client';

import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Group,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { StyledDrawer, StyledTextInput, StyledSelect, StyledTextarea } from '@/shared/components';
import { useAppSelector } from '@/redux/hooks';
import { useEffect, useState } from 'react';
import { showNotification } from '@mantine/notifications';
import { axios } from '@/config';
import { IconDownload } from '@tabler/icons';

interface ViewQueryDrawerProps {
  opened: boolean;
  close: () => void;
  screenWidth: number;
    rowData: any;
}

const drawerSize = (screenWidth: number): string => {
  return screenWidth <= 991 ? '100%' : 'calc(100% - 280px)';
};

export default function ViewQueryDrawer({
  opened,
  close,
  screenWidth,
  rowData,
}: ViewQueryDrawerProps) {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const [formData, setFormData] = useState({
  title: '',
  message: '',
  category: '',
  attachment: ''
});

const downloadFile = async (key: string) => {
  try {
    const result = await axios.get(`/upload/file/${key}`, {
      responseType: 'blob'
    });

    const blobUrl = window.URL.createObjectURL(new Blob([result.data]));

    const downloadLink = document.createElement('a');
    downloadLink.href = blobUrl;
    downloadLink.setAttribute('download', key); // optional: extract filename from key if needed
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.URL.revokeObjectURL(blobUrl);

    showNotification({
      title: 'Success',
      message: 'File downloaded successfully!',
      color: 'green'
    });
  } catch (error) {
    console.error('Download failed:', error);
    showNotification({
      title: 'Error',
      message: 'Failed to download file.',
      color: 'red'
    });
  }
};

useEffect(() => {
  if (rowData) {
    setFormData({
      title: rowData.title || '',
      message: rowData.message || '',
      category: rowData.supportCategory?.name || '',
      attachment: rowData.supportAttachment?.name || ''
    });
  }
}, [rowData]);

console.log('ViewQueryDrawer rowData:', rowData);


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
      <Title order={2} mb="md">View Query</Title>
  <Box>
        <StyledTextInput
  label="Title"
  placeholder="Your query title"
  value={formData.title}
  onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, title: e.target.value })}
 />

<StyledSelect
  label="Category"
  placeholder="Your Ticket Category"
  data={[formData.category]}

  onChange={(value: any) => setFormData({ ...formData, category: value || '' })}
/>

<StyledTextarea
  label="Message"
  placeholder="Your query message"
  value={formData.message}
  minRows={4}
  onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, message: e.target.value })}
/>

<Flex gap="xs" align="center" mt="sm">
  <StyledTextInput
    label="Attachment"
    value={
      rowData?.supportAttachment?.type || 'No attachment'
    }
    disabled
    style={{ flex: 1 }}
  />

  <Tooltip label="Download Attachment" withArrow>
    <ActionIcon
     mt={14}
      variant="light"
      color="blue"
      onClick={() => {
        const key = rowData?.supportAttachment?.type;
        if (key && key.trim()) {
          downloadFile(key);
        } else {
          showNotification({
            title: 'No Attachment',
            message: 'No attachment key found.',
            color: 'yellow'
          });
        }
      }}
    >
      <IconDownload size={18} />
    </ActionIcon>
  </Tooltip>
</Flex>

        <Button mt="xl" color="blue">
          Submit Changes
        </Button>
      </Box>

    </StyledDrawer>
  );
}
