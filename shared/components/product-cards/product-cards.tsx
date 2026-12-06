import React, { useState } from 'react';
import { Badge, Box, Button, Card, Collapse, Divider, Group, Text } from '@mantine/core';

import { useAppSelector } from '@/redux/hooks';

interface CustomCardProps {
  id: number;
  pic: string;
  title: string;
  description: string;
  keyValuePairs: { key: string; value: string }[];
  status: boolean;
}

export const ProductCards: React.FC<CustomCardProps> = ({
  id,
  pic,
  title,
  description,
  keyValuePairs,
  status
}) => {
  const [isDescriptionExpanded, setDescriptionExpanded] = useState(false);

  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const toggleDescriptionExpand = () => {
    setDescriptionExpanded((prevExpanded) => !prevExpanded);
  };

  const isFree = id === 1 || id === 2;

  return (
    <Card
      radius="md"
      withBorder
      sx={{
        maxWidth: 355,
        padding: '20px',
        margin: '20px',
        border: `1px solid ${
          status ? '#228BE6' : colorScheme === 'dark' ? '#ebecef45' : '#CED4DA'
        }`,
        transition: 'box-shadow 0.3s ease-in-out',
        ':hover': {
          boxShadow: '0px 3px 8px rgba(0, 0, 0, 0.24)'
        },
        overflow: 'hidden'
      }}
    >
      <Card.Section>
        <img
          src={pic}
          alt={title}
          style={{
            width: 58,
            height: 58,
            color: '#228BE6',
            marginLeft: '20px',
            marginTop: '20px'
          }}
        />
      </Card.Section>

      <Group position="apart" mt="md" mb="xs">
        <Text weight={600} size={20}>
          {title}
        </Text>
        {isFree && (
          <Badge color="blue" variant="light">
            Free
          </Badge>
        )}
      </Group>

      <Text
        size="sm"
        color="dimmed"
        style={{
          flex: 1,
          overflow: 'hidden',
          textAlign: 'justify',
          zIndex: isDescriptionExpanded ? 1 : 'auto'
        }}
      >
        {isDescriptionExpanded ? description : `${description.slice(0, 185)}...`}
      </Text>

      <Button style={{ marginTop: '15px' }} onClick={toggleDescriptionExpand}>
        {isDescriptionExpanded ? 'Back' : 'Details'}
      </Button>

      <Divider
        style={
          colorScheme === 'dark'
            ? { marginTop: '20px', marginBottom: '20px', borderColor: '#ebecef45' }
            : { marginTop: '20px', marginBottom: '20px', borderColor: '#CED4DA' }
        }
      />

      <Collapse in={!isDescriptionExpanded}>
        {status ? (
          <Box mt="sm">
            {keyValuePairs.map(({ key, value }, index) => (
              <Box
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}
              >
                <Text size="sm">{key}</Text>
                <Text size="sm" style={{ textAlign: 'right' }}>
                  {key === 'Subscribed On' ? value.split('T')[0] : value}
                </Text>
              </Box>
            ))}
          </Box>
        ) : (
          <Box mt="sm">
            <Text size="sm" color="dimmed">
              This module is currently disabled. You can get the necessary reports of a module after
              enabling it.
            </Text>
            <Box>
              <Button
                onClick={() => window.open('https://sysonex.com/sysrisk/#price', '_blank')}
                style={{ marginRight: '10px', marginTop: '15px' }}
              >
                Pricing
              </Button>
              <Button
                onClick={() => window.open('https://sysonex.com/contact-us/', '_blank')}
                style={{ marginTop: '15px' }}
              >
                Request for demo
              </Button>
            </Box>
          </Box>
        )}

        <Divider
          style={
            colorScheme === 'dark'
              ? { marginTop: '20px', marginBottom: '20px', borderColor: '#ebecef45' }
              : { marginTop: '20px', marginBottom: '20px', borderColor: '#CED4DA' }
          }
        />
      </Collapse>

      <Box
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '5px'
        }}
      >
        <Text size="sm" style={{ color: status ? '#228BE6' : '#CED4DA' }}>
          Status: {status ? 'Active' : 'Under Development'}
        </Text>
      </Box>
    </Card>
  );
};
