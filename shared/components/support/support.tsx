import { useState } from 'react';
import { AxiosError } from 'axios';
import { Box, Button, Divider, Flex, Group, LoadingOverlay, Text, Title } from '@mantine/core';
import { isEmail, isNotEmpty, useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';
import PhoneInput from 'react-phone-input-2'

import { axios } from '@/config';
import { useAppSelector } from '@/redux/hooks';
import { StyledTextInput, StyledTextarea } from '@/shared/components';

import 'react-phone-input-2/lib/style.css'

interface FormData {
    email: string;
    phone: string;
    subject: string;
    message: string;
}

const Support = () => {
  const [loading, setLoading] = useState(false);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const auth = useAppSelector((state) => state.auth);
  
  const form = useForm<FormData>({
    initialValues: {
      email: '',
      phone: '',
      subject: '',
      message: '',
    },

    validate: {
        email: isEmail('Enter a valid email!'),
        subject: isNotEmpty('Subject is required!'),
        message: isNotEmpty('Message is required!'),
      },
    });

    const onSubmit = async (values: FormData) => {
        setLoading(true);

        try {
            const data = await axios.post('/support', values);

            if (data) {
              form.reset();

              showNotification({
                title: 'Success',
                message: 'Support message added Successfully!',
                color: 'green'
              });
          }
        } catch (error: AxiosError | any) {
            showNotification({
              title: 'Error',
              color: 'red',
              message: error?.message
            });
          } finally {
          setLoading(false);
        }
    };

  return (
      <Box>
        <Box mb={30}>
          <Title order={2}>Support</Title>
          <Divider my="sm" />

          <Box pos="relative">
              {loading && (
                <Flex
                  align="center"
                  justify="center"
                  style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000 }}
                >
                  <LoadingOverlay
                    visible={loading}
                    radius="sm"
                    loaderProps={{ color: 'blue', type: 'bars' }}
                  />
                </Flex>
              )}
           <form onSubmit={form.onSubmit(onSubmit)}>
             <StyledTextInput
               withAsterisk
               label="Email"
               placeholder="Email"
               {...form.getInputProps('email')}
             />

            <Box sx={{ marginTop: '16px', marginBottom: '16px' }}>
              <Text fz='sm' mb='xs'>Phone</Text>
              <PhoneInput
                country={'us'}
                placeholder="Enter phone number (Optional)"
                {...form.getInputProps('phone')}
                inputStyle={colorScheme === 'dark' ? 
                  { width: '100%', background: '#25262b', border: '1px solid #373A40', borderRadius: '0' }
                    :
                  { width: '100%', borderRadius: '0' }
                }
              />
            </Box>

             <StyledTextInput
               withAsterisk
               mt="sm"
               label="Subject"
               placeholder="Subject"
               {...form.getInputProps('subject')}
             />

             <StyledTextarea
               withAsterisk
               mt="sm"
               label="Message"
               placeholder="Message"
               {...form.getInputProps('message')}
             />

             <Group position="right" mt="md">
              <Button type="submit">
                Submit
              </Button>
             </Group>
            </form>
          </Box>
        </Box>
      </Box>
  );
};

export default Support;
