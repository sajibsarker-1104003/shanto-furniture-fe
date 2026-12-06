import { useState } from 'react';
import { Box, Button, Card, Flex, Grid, LoadingOverlay, PasswordInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';
import { AxiosError } from 'axios';

import { axios } from '@/config';
import { useAppSelector } from '@/redux/hooks';

export const ChangePassword = ({ close }: any) => {
  const auth = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const changePasswordForm = useForm({
    initialValues: {
      previousPassword: '',
      newPassword: '',
      reEnterNewPassword: ''
    }
  });

  const submitPasswordChange = async (values: any) => {
    try {
      setLoading(true);
      const resp = await axios.patch(`party/${auth.user?.email}/password`, values);

      if (resp) {
        setLoading(false);
        close();

        showNotification({
          title: 'Success',
          message: 'Password has been changed!',
          color: 'green'
        });
      }
    } catch (err) {
      const { response } = err as AxiosError;
      if (response && response.data) {
        const { data } = response as any;
        const message = data.message as string;
        showNotification({
          title: 'Failed',
          message: message,
          color: 'red'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={changePasswordForm.onSubmit((values) => {
        submitPasswordChange(values);
      })}
    >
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
        <Box>
          <Card sx={{ border: '1px solid #DADCE0' }} shadow="sm">
            <Grid gutter={3}>
              <Grid.Col sm={12} md={6}>
                <PasswordInput
                  placeholder="Password"
                  label="Current password"
                  {...changePasswordForm.getInputProps('previousPassword')}
                  withAsterisk
                />
              </Grid.Col>
            </Grid>
            <Grid gutter={4} py={10}>
              <Grid.Col sm={12} md={6}>
                <PasswordInput
                  placeholder="Password"
                  label="New password"
                  {...changePasswordForm.getInputProps('newPassword')}
                  description="Password must include at least one letter, number and special character"
                  withAsterisk
                  inputWrapperOrder={['label', 'input', 'description']}
                />
              </Grid.Col>
              <Grid.Col sm={12} md={6}>
                <PasswordInput
                  placeholder="Password"
                  label="Re-enter new password"
                  {...changePasswordForm.getInputProps('reEnterNewPassword')}
                  withAsterisk
                />
              </Grid.Col>
            </Grid>
            <Button type="submit">Save</Button>
          </Card>
        </Box>
      </Box>
    </form>
  );
};
