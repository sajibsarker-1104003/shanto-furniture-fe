import React, { useState } from 'react';
import { Button, Text, Anchor, Box, Image, LoadingOverlay, Flex } from '@mantine/core';
import { IconMail, IconUser } from '@tabler/icons';
import { isEmail, useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';
import Link from 'next/link';

import { StyledTextInput } from '@/shared/components';
import logo from '@/assets/converted.png';
import { axios } from '@/config';
import {
  StyledLoginGridWrapper,
  StyledLoginLeftBox,
  StyledLoginRightBox,
  StyledLoginWrapperBox,
  StyledLoginCard
} from '@/styles/login.styles';

export default function ForgetPassword() {
  const [forgetPasswordLoading, setForgetPasswordLoading] = useState(false);
  const [forgetPasswordSubmitMessage, setForgetPasswordSubmitMessage] = useState('');
  const [loading, setLoading] = useState(false);

  interface IforgetPassword {
    email: string;
    username: string;
  }

  const initialForgetPasswordValu: IforgetPassword = {
    email: '',
    username: ''
  };

  const loginFormValidator = {
    email: isEmail('Please enter a valid email'),
    username: (username: string) => (username.length > 0 ? null : 'Please enter a username')
  };

  const forgetPasswordform = useForm({
    initialValues: initialForgetPasswordValu,
    validate: loginFormValidator
  });

  const handleForgetPasswordSubmit = async () => {
    setForgetPasswordLoading(true);
    setForgetPasswordSubmitMessage('');

    try {
      setLoading(true);
      const { data } = await axios.post(`/auth/reset-password`, forgetPasswordform.values);

      if (data) {
        setLoading(false);

        showNotification({
          title: 'Success!',
          message: 'Success! A email will be send to you shortly',
          color: 'green'
        });
      }
      
      setForgetPasswordSubmitMessage(
        'An email with a password reset instruction will shortly be sent to both you and the admin organisation'
      );
      forgetPasswordform.reset();
    } catch (error) {
      showNotification({
        title: 'Error!',
        message: 'Failed to send email',
        color: 'red'
      });
    } finally {
      setForgetPasswordLoading(false);
      setLoading(false);
    }
  };

  return (
    <StyledLoginWrapperBox>
      <StyledLoginGridWrapper>
        <StyledLoginLeftBox>
          <Box>
            <Box>
              <Link href="https://sysonex.com/" passHref>
                <a target="_blank" rel="noopener noreferrer">
                  <Image maw={190} src={logo.src} alt="Sysonex logo" />
                </a>
              </Link>
            </Box>
            <Text c="gray">Solutions that inspire you!</Text>
          </Box>
        </StyledLoginLeftBox>
        <StyledLoginRightBox>
          {/* @ts-ignore */}
          <Box>
            <Text fw={500} mb={8}>
              Forgot Password
            </Text>
            {/*@ts-ignore*/}
            <StyledLoginCard p={20} sx={{ border: '1px solid #DADCE0' }}>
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
              <form onSubmit={forgetPasswordform.onSubmit(handleForgetPasswordSubmit)}>
                <Text color="dimmed" mb={16}>
                  Please enter your email and username
                </Text>
                <StyledTextInput
                  label="Email"
                  my={10}
                  placeholder="Enter your email"
                  withAsterisk
                  icon={<IconMail />}
                  {...forgetPasswordform.getInputProps('email')}
                />
                <StyledTextInput
                  label="Username"
                  icon={<IconUser />}
                  my={10}
                  placeholder="Enter your username"
                  withAsterisk
                  {...forgetPasswordform.getInputProps('username')}
                />
                <Text my={10} color="blue" fz="sm">
                  {forgetPasswordSubmitMessage && forgetPasswordSubmitMessage}
                </Text>
                <LoadingOverlay visible={forgetPasswordLoading} />
                <Button type="submit" w="100%" mt={20} mb={5}>
                  Send Email
                </Button>
                <Text color="dimmed" fz="xs">
                  Go Back to{'  '}
                  <Link href="/login" legacyBehavior={true} passHref>
                    <Anchor>login page</Anchor>
                  </Link>
                </Text>
              </form>
              </Box>
            </StyledLoginCard>
          </Box>
        </StyledLoginRightBox>
      </StyledLoginGridWrapper>
    </StyledLoginWrapperBox>
  );
}
