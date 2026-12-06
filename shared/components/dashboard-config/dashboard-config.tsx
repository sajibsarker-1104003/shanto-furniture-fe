import React, { useEffect, useState } from 'react';
import { Box, Button, Card, Divider, List, Switch, Text, ThemeIcon, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconNumber1, IconNumber2 } from '@tabler/icons';

import { axios } from '@/config';
import {
  riskStatusSwitches,
  riskEventSwitches,
  riskApprovalStatusSwitches,
  generalInformationSwitches
} from './dashboard-config-constants';
import { useAppSelector } from '@/redux/hooks';
import { currentModuleProductId } from '@/shared/helpers';

const dashboardConfig = ({ configType }: { configType: 'enterprise' | 'project' }) => {
  const growthChartSwitches = [
    {
      name: 'overallGrowth',
      themeIcon: <IconNumber1 size={16} color="black" />,
      label: 'Overall Growth',
      open: true
    },
    {
      name: "individualGrowth",
      themeIcon: <IconNumber2 size={16} color="black" />,
      label: `Growth by ${configType} name`,
      open: true
    }
  ];

  const piChartSwitches = [
    {
      name: "viewByStatus",
      themeIcon: <IconNumber1 size={16} color="black" />,
      label: configType === 'project' ? 'Project' : 'Enterprise' + 'name by status pie chart',
      open: true
    },
    {
      name: "viewByApprovalStatus",
      themeIcon: <IconNumber1 size={16} color="black" />,
      label: configType === 'project' ? 'Project' : 'Enterprise' + 'name by approval status pie chart',
      open: true
    },
    {
      name: "viewByCategory",
      themeIcon: <IconNumber1 size={16} color="black" />,
      label: configType === 'project' ? 'Project' : 'Enterprise' + 'name by category pie chart',
      open: true
    }
  ];

  const [switchRiskStatusValues, setSwitchRiskStatusValues] = useState(riskStatusSwitches);
  const [switchRiskEventValues, setSwitchRiskEventValues] = useState(riskEventSwitches);
  const [switchRiskApprovalStatusValues, setSwitchRiskApprovalStatusValues] = useState(
    riskApprovalStatusSwitches
  );
  const [switchGeneralInformationValues, setSwitchGeneralInformationValues] = useState(
    generalInformationSwitches
  );
  const [switchPiChartValues, setSwitchPiChartValues] = useState(piChartSwitches);
  const [switchGrowthChartValues, setSwitchGrowthChartValues] = useState(growthChartSwitches);

  const auth = useAppSelector((state) => state.auth);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const productId = useAppSelector((state) => state.module.originalId);

  const handleRiskStatusSwitch = (index: number) => {
    setSwitchRiskStatusValues((switchRiskStatusValues) =>
      switchRiskStatusValues.map((val, cur) => (cur === index ? { ...val, open: !val.open } : val))
    );
  };

  const handleRiskEventSwitch = (index: number) => {
    setSwitchRiskEventValues((switchRiskEventValue) =>
      switchRiskEventValue.map((val, cur) => (cur === index ? { ...val, open: !val.open } : val))
    );
  };

  const handleRiskApprovalSwitch = (index: number) => {
    setSwitchRiskApprovalStatusValues((switchRiskStatusValue) =>
      switchRiskStatusValue.map((val, cur) => (cur === index ? { ...val, open: !val.open } : val))
    );
  };

  const handleGeneralInformationSwitch = (index: number) => {
    setSwitchGeneralInformationValues((switchGeneralInformationValue) =>
      switchGeneralInformationValue.map((val, cur) =>
        cur === index ? { ...val, open: !val.open } : val
      )
    );
  };

  const handlePieChartSwitch = (index: number) => {
    setSwitchPiChartValues((switchPieChartValue) =>
      switchPieChartValue.map((val, cur) => (cur === index ? { ...val, open: !val.open } : val))
    );
  };

  const handleGrowthSwitches = (index: number) => {
    setSwitchGrowthChartValues((switchPiChartValue) =>
      switchPiChartValue.map((val, cur) => (cur === index ? { ...val, open: !val.open } : val))
    );
  };

  const saveConfig = async () => {
    const updatedConfigData = {
      riskStatus: switchRiskStatusValues.reduce(
        (acc, { name, open }) => ({ ...acc, [name]: open }),
        {}
      ),
      riskEvent: switchRiskEventValues.reduce(
        (acc, { name, open }) => ({ ...acc, [name]: open }),
        {}
      ),
      riskApprovalStatus: switchRiskApprovalStatusValues.reduce(
        (acc, { name, open }) => ({ ...acc, [name]: open }),
        {}
      ),
      generalInformation: switchGeneralInformationValues.reduce(
        (acc, { name, open }) => ({ ...acc, [name]: open }),
        {}
      ),
      piChart: switchPiChartValues.reduce((acc, { name, open }) => ({ ...acc, [name]: open }), {}),
      growthChart: switchGrowthChartValues.reduce(
        (acc, { name, open }) => ({ ...acc, [name]: open }),
        {}
      )
    };

    const id = currentModuleProductId();

    try {
      const username = auth?.user?.email;
      const { data } = await axios.patch(
        `/client-dashboard/config/${id}`,
        updatedConfigData
      );

      if (data) {
        showNotification({
          title: 'Success',
          message: 'Dashboard config saved successfully',
          color: 'green'
        });
      }
    } catch (e) {
      showNotification({
        title: 'Error',
        message: 'Error while saving dashboard config',
        color: 'red'
      });
    }
  };

  const getDashboardConfig = async (username: string, configType: string) => {
    const id = currentModuleProductId();

    try {
      const { data } = await axios.get(`/client-dashboard/config/${id}`);
      const riskStatusValues: boolean[] = [];
      const riskEventValues: boolean[] = [];
      const genInfoValues: boolean[] = [];
      const riskApprovalStatusValues: boolean[] = [];
      const piChartValues: boolean[] = [];
      const growthChartValues: boolean[] = [];

      for (const key in data.riskStatus) {
        if (data.riskStatus.hasOwnProperty(key)) {
          riskStatusValues.push(data.riskStatus[key]);
        }
      }

      for (const key in data.riskEvent) {
        if (data.riskEvent.hasOwnProperty(key)) {
          riskEventValues.push(data.riskEvent[key]);
        }
      }

      for (const key in data.riskApprovalStatus) {
        if (data.riskApprovalStatus.hasOwnProperty(key)) {
          riskApprovalStatusValues.push(data.riskApprovalStatus[key]);
        }
      }

      for (const key in data.generalInformation) {
        if (data.generalInformation.hasOwnProperty(key)) {
          genInfoValues.push(data.generalInformation[key]);
        }
      }

      for (const key in data.piChart) {
        if (data.piChart.hasOwnProperty(key)) {
          piChartValues.push(data.piChart[key]);
        }
      }

      for (const key in data.growthChart) {
        if (data.growthChart.hasOwnProperty(key)) {
          growthChartValues.push(data.growthChart[key]);
        }
      }

      setSwitchRiskStatusValues(
        switchRiskStatusValues.map((val, index) => ({ ...val, open: riskStatusValues[index] }))
      );

      setSwitchRiskEventValues(
        switchRiskEventValues.map((val, index) => ({ ...val, open: riskEventValues[index] }))
      );

      setSwitchRiskApprovalStatusValues(
        switchRiskApprovalStatusValues.map((val, index) => ({
          ...val,
          open: riskApprovalStatusValues[index]
        }))
      );

      setSwitchGeneralInformationValues(
        switchGeneralInformationValues.map((val, index) => ({ ...val, open: genInfoValues[index] }))
      );

      setSwitchPiChartValues(
        switchPiChartValues.map((val, index) => ({ ...val, open: piChartValues[index] }))
      );

      setSwitchGrowthChartValues(
        switchGrowthChartValues.map((val, index) => ({ ...val, open: growthChartValues[index] }))
      );
    } catch (e) {
      showNotification({
        title: 'Error',
        message: 'Error while fetching dashboard config',
        color: 'red'
      });
    }
  };

  useEffect(() => {
    if (auth.user) {
      const username = auth.user.email;
      getDashboardConfig(username, configType);
    }
  }, [auth]);

  return (
    <Box>
      <Box mb={30}>
        <Title>
          {configType.charAt(0).toUpperCase() + configType.slice(1)} Dashboard Configuration
        </Title>
        <Divider my="sm" />
      </Box>
      <Box>
        <Text color={colorScheme === 'dark' ? 'inherit' : 'gray'}>
          Config your enterprise dashboard to customize your views
        </Text>
      </Box>
      <Box mt={32}>
        <Text fw={500}>Risk Status Selection</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchRiskStatusValues.map((switchRiskStatus, index) => (
              <List.Item key={index}>
                <Switch
                  label={switchRiskStatus.label}
                  checked={switchRiskStatus.open}
                  onChange={() => handleRiskStatusSwitch(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Text fw={500}>Risk Events Selection</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchRiskEventValues.map((riskEventSwitchTile, index) => (
              <List.Item key={index}>
                <Switch
                  label={riskEventSwitchTile.label}
                  checked={riskEventSwitchTile.open}
                  onChange={() => handleRiskEventSwitch(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Text fw={500}>General Information</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchGeneralInformationValues.map((generalInformationTile, index) => (
              <List.Item key={index}>
                <Switch
                  label={generalInformationTile.label}
                  checked={generalInformationTile.open}
                  onChange={() => handleGeneralInformationSwitch(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Text fw={500}>Risk Approval Status</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchRiskApprovalStatusValues.map((riskApprovalStatusTile, index) => (
              <List.Item key={index}>
                <Switch
                  label={riskApprovalStatusTile.label}
                  checked={riskApprovalStatusTile.open}
                  onChange={() => handleRiskApprovalSwitch(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Text fw={500}>Pie Chart Status</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchPiChartValues.map((piChartTile, index) => (
              <List.Item key={index}>
                <Switch
                  label={piChartTile.label}
                  checked={piChartTile.open}
                  onChange={() => handlePieChartSwitch(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Text fw={500}>Growth Status</Text>
        <Card
          mt={8}
          sx={
            colorScheme === 'dark'
              ? { border: '1px solid #ebecef45' }
              : { border: '1px solid #DADCE0' }
          }
        >
          <List spacing="xs" p={16} size="sm" center withPadding sx={{ listStyle: 'none' }}>
            {switchGrowthChartValues.map((growthChartTile, index) => (
              <List.Item key={index}>
                <Switch
                  label={growthChartTile.label}
                  checked={growthChartTile.open}
                  onChange={() => handleGrowthSwitches(index)}
                />
              </List.Item>
            ))}
          </List>
        </Card>
      </Box>
      <Box mt={24}>
        <Button onClick={saveConfig} px={50} radius={0}>
          Save
        </Button>
      </Box>
    </Box>
  );
};

export default dashboardConfig;
