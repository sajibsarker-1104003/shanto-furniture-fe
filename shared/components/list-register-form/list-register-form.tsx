import { useState } from 'react';
import { Box, Button, Drawer, Flex, Group, LoadingOverlay, Select, TextInput, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';

import { axios } from '@/config';
import { listRegisterFormValidator } from './list-register-form-helper';
import {
  architectureRiskAreaLabel,
  impactSeverityLabel,
  likelihoodLabel,
  riskStatusLabel
} from './list-register-form.constants';
import { IListRegisterFormProps } from './typings';

const ListRegisterForm = ({ opened, setOpened, title = '', typeOf }: IListRegisterFormProps) => {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      title: '',
      likelihood: '',
      impact: '',
      description: '',
      architecture: '',
      owner: '',
      assign: '',
      monitors: []
    },
    validate: listRegisterFormValidator
  });
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post(`/api/reg/${typeOf}/create`, form.values);
      if (data) {
        setLoading(false);
        form.reset();
      }
    } catch (err) {
      form.reset();
      alert('Form Submitted');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Drawer
        opened={opened}
        title={title}
        onClose={() => setOpened(false)}
        padding="xl"
        size="xl"
        position="right"
        transitionDuration={600}
        transitionTimingFunction="ease"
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
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <TextInput
              label="Title"
              placeholder="Enter a Title"
              withAsterisk
              {...form.getInputProps('title')}
            />
            <Select
              label="Likelihood"
              data={likelihoodLabel}
              placeholder="Select an option"
              clearable
              {...form.getInputProps('likelihood')}
            />

            <Select
              label="Impact Severity"
              data={impactSeverityLabel}
              placeholder="Select an option"
              clearable
              {...form.getInputProps('impact')}
            />
            <Textarea placeholder="Write your description here" label="Description" />
            <Select
              label="Architecture Risk Area"
              data={architectureRiskAreaLabel}
              placeholder="Select an option"
              clearable
              {...form.getInputProps('architecture')}
            />
            <TextInput
              label="Risk Owner"
              placeholder="Enter risk owner name"
              {...form.getInputProps('owner')}
            />
            <TextInput
              label="Risk assigned to"
              placeholder="Risk assigned to : "
              {...form.getInputProps('assgin')}
            />
            <Select
              label="Risk Status"
              data={riskStatusLabel}
              placeholder="Select an option"
              clearable
              {...form.getInputProps('status')}
            />
            <Group mt="xl">
              <Button type="submit" radius={0}>
                Submit
              </Button>
              <Button onClick={() => form.reset()} radius={0}>
                Reset
              </Button>
            </Group>
          </form>
        </Box>
      </Drawer>
    </>
  );
};

export default ListRegisterForm;
