import { AxiosError } from 'axios';
import { Button, Modal, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';

import { axios } from '@/config';

const EditAdminAccess = ({ opened, setOpened, selectedAdmin, getAllAdmins }: any) => {

  const submitEditUserForm = async (values: any) => {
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

      const updatedAdminData = {
        ...updatedFields,
        isAdmin: false
      };

      const editedUser = await axios.patch(`/party/${values.email}`, updatedAdminData);

      if (editedUser) {
        setOpened(false);
        getAllAdmins();
        showNotification({
          title: 'Success',
          color: 'green',
          message: 'Admin updated successfully!'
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
    }
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title="Remove Admin Access"
      >
        <Text>Remove <span style={{ color: '#44bdeb' }}>{selectedAdmin?.username}</span> from Admins!</Text>

        <Button onClick={() => submitEditUserForm(selectedAdmin)} radius="xs" size="xs" uppercase my={16}>
          Remove
        </Button>
      </Modal>
    </>
  );
}

export default EditAdminAccess;
