import React, { useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { Box, Button, Card, Checkbox, Flex, LoadingOverlay, MultiSelect } from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';

import { axios } from '@/config';
import { useAppSelector } from '@/redux/hooks';
import { StyledBorderedBox } from '@/shared/components';
import {
  StyledDrawer,
  StyledMultiSelect,
  StyledPasswordInput,
  StyledTextInput
} from '../form-styles';

interface EditUserModalProps {
  opened: boolean;
  setOpenCreateUser: React.Dispatch<React.SetStateAction<boolean>>;
  title?: string;
  user: any;
}

interface EditUserFormType {
  firstName: string;
  lastName: string;
  password: string;
  isAdmin?: boolean;
}

const editUserInitialValues: EditUserFormType = {
  firstName: '',
  lastName: '',
  password: '',
  isAdmin: false
};

const EditUser = ({ opened, setOpenCreateUser, title, user }: EditUserModalProps) => {
  const [userGroups, setUserGroups] = useState<{ label: string; value: string }[]>([]);
  const [defaultUserGroups, setDefaultUserGroups] = useState<any[]>([]);
  const [selectedUserGroups, setSelectedUserGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const auth = useAppSelector((state) => state.auth);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);

  const editUserForm = useForm({
    initialValues: editUserInitialValues,

    validate: {
      firstName: isNotEmpty('First name is required'),
      lastName: isNotEmpty('Last name is required')
    }
  });

  const submitEditUserForm = async (values: EditUserFormType) => {
    try {
      const updatedFields = {};

      if (values.firstName !== '') {
        Object.defineProperty(updatedFields, 'firstName', {
          value: values.firstName,
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
      if (values.lastName !== '') {
        Object.defineProperty(updatedFields, 'lastName', {
          value: values.lastName,
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
      if (values.password !== '') {
        Object.defineProperty(updatedFields, 'password', {
          value: values.password,
          writable: true,
          enumerable: true,
          configurable: true
        });
      }

      let updatedAdminData;

      if (user?.isAdmin === true) {
        updatedAdminData = {
          ...updatedFields,
          isAdmin: true
        };
      } else {
        updatedAdminData = {
          ...updatedFields,
          isAdmin: values.isAdmin
        };
      }

      setLoading(true);

      const editedUser = await axios.patch(`/party/${user.email}`, updatedAdminData);

      if (editedUser) {
        setLoading(false);
        editUserForm.reset();
        setOpenCreateUser(false);
        showNotification({
          title: 'Success',
          color: 'green',
          message: 'User updated successfully'
        });
      }
    } catch (error: AxiosError | any) {
      const { response } = error;

      let errorMessage = '';

      if (typeof response?.data?.message === 'string') {
        errorMessage = response?.data?.message;
      } else if (Array.isArray(response?.data?.message) && response?.data?.message.length > 0) {
        errorMessage = response?.data?.message[0];
      }

      showNotification({
        title: 'Error',
        color: 'red',
        message: errorMessage
      });

      showNotification({
        title: 'Error',
        color: 'red',
        message: 'Error while updating user!'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {}, []);

  const handleUserGroupChange = async (values: any) => {
    setSelectedUserGroups(values);
  };

  return (
    <>
      <StyledDrawer
        opened={opened}
        title={title}
        onClose={() => setOpenCreateUser(false)}
        padding="xl"
        size="xl"
        position="right"
        transitionDuration={600}
        transitionTimingFunction="ease"
      >
        <Box mt={28}>
          <Card
            p={16}
            sx={
              colorScheme === 'dark'
                ? { border: '1px solid #ebecef45' }
                : { border: '1px solid #DADCE0' }
            }
          >
            <Box my={24} pos="relative">
              {loading && (
                <Flex
                  align="center"
                  justify="center"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 1000
                  }}
                >
                  <LoadingOverlay
                    visible={loading}
                    radius="sm"
                    loaderProps={{ color: 'blue', type: 'bars' }}
                  />
                </Flex>
              )}
              <form onSubmit={editUserForm.onSubmit((values) => submitEditUserForm(values))}>
                <StyledTextInput
                  label="First Name"
                  withAsterisk
                  placeholder="Write the first name"
                  {...editUserForm.getInputProps('firstName')}
                />

                <StyledTextInput
                  label="Last Name"
                  withAsterisk
                  placeholder="Write the last name"
                  {...editUserForm.getInputProps('lastName')}
                />

                <StyledTextInput
                  disabled
                  label="User Name"
                  withAsterisk
                  placeholder="Write the username"
                  value={user?.username}
                  description="user name cannot be updated"
                />

                <StyledTextInput
                  disabled
                  label="Email"
                  withAsterisk
                  placeholder="Write the email"
                  description="email cannot be updated"
                  value={user?.email}
                />

                <StyledPasswordInput
                  label="Password"
                  description="Leave this blank if you do not want to update the password"
                  {...editUserForm.getInputProps('password')}
                />

                {user?.isAdmin === false && (
                  <Checkbox
                    label="Administrative Access"
                    {...editUserForm.getInputProps('isAdmin')}
                    mt={24}
                    mb={24}
                  />
                )}

                <Box sx={{ textAlign: 'right' }} mt={16}>
                  <Button type="submit" w={150} radius={0}>
                    Update
                  </Button>
                </Box>
              </form>
            </Box>
          </Card>
        </Box>
      </StyledDrawer>
    </>
  );
};

export default EditUser;
