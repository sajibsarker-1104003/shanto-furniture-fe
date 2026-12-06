import { FC, useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { Box, Button, Card, Center, Flex, Grid, LoadingOverlay, Table, TextInput } from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';

import { axios } from '@/config';
import { CompanyInfo } from '@/types/account-settings';
import { IAuthState } from '@/redux/slices/AuthSlice/AuthSliceTypes';
import { useAppSelector } from '@/redux/hooks';
import { StyledHeaderLink } from '@/styles/profile.styles';

interface CompanyInfoFormTypes extends Omit<CompanyInfo, 'id'> {}

interface AuthProp {
  auth: IAuthState;
}

const companyInfoInitialValues: CompanyInfoFormTypes = {
  name: '',
  country: '',
  currency: ''
};

export const CompanyInfoForm: FC<AuthProp> = ({ auth }) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>();
  const [loading, setLoading] = useState(false);

  const getCompanyInfo = async () => {
    try {
      const { data } = await axios.get('/company');

      setCompanyInfo(data[0]);
    } catch (error) {
      if (auth.user) {
        showNotification({
          title: 'Error',
          message: "Couldn't fetch company info!",
          color: 'red'
        });
      }
    }
  };

  const updateCompanyInfoForm = useForm({
    initialValues: companyInfoInitialValues,

    validate: {
      name: isNotEmpty('Company name is required'),
      country: isNotEmpty('Country is required'),
      currency: isNotEmpty('Currency is required')
    }
  });
  useEffect(() => {
    getCompanyInfo();
  }, []);

  useEffect(() => {
    if (companyInfo) {
      updateCompanyInfoForm.setValues({
        name: companyInfo.name,
        country: companyInfo.country,
        currency: companyInfo.currency
      });
    }
  }, [companyInfo]);

  const submitUpdateCompanyInfoForm = async (values: CompanyInfoFormTypes) => {
    try {
      setLoading(true);
      const updatedCompanyInfo = await axios.patch('/company/update', values);

      if (updatedCompanyInfo) {
        setLoading(false);
        await getCompanyInfo();
        showNotification({
          title: 'Success',
          color: 'green',
          message: 'Company info updated successfully'
        });
        window.location.reload();
      }
    } catch (e) {
      const { response } = e as AxiosError;

      if (response && response.status === 400) {
        const { message } = response.data as { message: string };
        showNotification({
          title: 'Error',
          message: message
        });
      }

      showNotification({
        title: 'Error',
        message: 'Error updating company info'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Grid>
        <Grid.Col span={12}>
          <Card
            sx={
              colorScheme === 'dark'
                ? { position: 'unset', border: '1px solid #ebecef45' }
                : { position: 'unset', border: '1px solid #DADCE0' }
            }
            shadow="sm"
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
             <form
              onSubmit={updateCompanyInfoForm.onSubmit((values) =>
                submitUpdateCompanyInfoForm(values)
              )}
            >
              <Grid>
                <Grid.Col xs={12} md={2}></Grid.Col>
                <Grid.Col span={12} md={10}>
                  <Table>
                    <tbody>
                      <tr>
                        <td>
                          <b>Company Name:</b>
                        </td>
                        <td>
                          <TextInput
                            placeholder="name"
                            {...updateCompanyInfoForm.getInputProps('name')}
                          />
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b>Country:</b>
                        </td>
                        <td>
                          <TextInput
                            placeholder="USA"
                            {...updateCompanyInfoForm.getInputProps('country')}
                          />
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b>Currency:</b>
                        </td>
                        <td>
                          <TextInput
                            placeholder="USD"
                            {...updateCompanyInfoForm.getInputProps('currency')}
                          />
                        </td>
                      </tr>

                      <tr>
                        <td colSpan={2}></td>
                      </tr>
                    </tbody>
                  </Table>
                </Grid.Col>
                <Grid.Col span={12}>
                  <Center mt={40}>
                    <StyledHeaderLink>
                      <Button type="submit" radius={0}>
                        Update
                      </Button>
                    </StyledHeaderLink>
                  </Center>
                </Grid.Col>
              </Grid>
             </form>
           </Box>
          </Card>
        </Grid.Col>
        <Grid.Col sm={1} span={0}></Grid.Col>
      </Grid>
    </Box>
  );
};
