import { forwardRef } from 'react';
import { Avatar, Group, Text } from '@mantine/core';

import { ItemProps } from '@/types/account-settings';

export const SelectItem = forwardRef<HTMLDivElement, ItemProps>(
  ({ image, label, description, ...others }: ItemProps, ref) => (
    <div ref={ref} {...others}>
      <Group noWrap>
        <Avatar src={image} sx={{ border: '2px solid #cec9c9' }} />

        <div>
          <Text size="sm">{label}</Text>
        </div>
      </Group>
    </div>
  )
);
