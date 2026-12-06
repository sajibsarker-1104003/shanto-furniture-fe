import React, { useState } from 'react';
import { Text, Card, Modal, Box } from '@mantine/core';
import { useViewportSize } from '@mantine/hooks';

import { IGraphWrapper } from './graph-wrapper-types';
import { useAppSelector } from '@/redux/hooks';

const GraphWrapper = ({ children, title, content }: IGraphWrapper) => {
  const { width } = useViewportSize();

  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const isScreenMd = () => {
    if (width >= 768) {
      return true;
    }
    return false;
  };

  const handleModalButtonClick = () => {
    if (isScreenMd()) {
      setIsOpen(true);
    }
  };
  const [isOpen, setIsOpen] = useState(false);

  const Tiles = () => {
    return (
      <Box>
        <Text fw={500} mb={11}>
          {title}
        </Text>
        <Card
          onClick={() => handleModalButtonClick()}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45', height: '100%' }
              : { border: '1px solid #DADCE0', height: '100%' }
          }
        >
          <Text size="xs" color={colorScheme === 'dark' ? 'inherit' : '#666666'} mb={16}>
            {content}
          </Text>
          {children}
        </Card>
      </Box>
    );
  };

  return (
    <>
      <Tiles />
      {isScreenMd() && (
        <Modal
          size="75%"
          opened={isOpen}
          onClose={() => {
            setIsOpen(false);
          }}
        >
          <Tiles />
        </Modal>
      )}
    </>
  );
};

const BaseGraphWrapper = ({ children }: { children: React.ReactNode }) => {
  const { width } = useViewportSize();
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const isScreenMd = () => {
    if (width >= 768) {
      return true;
    }
    return false;
  };

  const handleModalButtonClick = () => {
    if (isScreenMd()) {
      setIsOpen(true);
    }
  };
  const [isOpen, setIsOpen] = useState(false);

  const Tiles = () => {
    return (
      <Box>
        <Card
          onClick={() => handleModalButtonClick()}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          {children}
        </Card>
      </Box>
    );
  };

  return (
    <>
      <Tiles />
      {isScreenMd() && (
        <Modal
          size="75%"
          opened={isOpen}
          onClose={() => {
            setIsOpen(false);
          }}
        >
          <Tiles />
        </Modal>
      )}
    </>
  );
};

export { GraphWrapper, BaseGraphWrapper };
