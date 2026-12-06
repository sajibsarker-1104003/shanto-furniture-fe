import React from 'react';
import { Box, Card, Grid, TabsProps, Tabs, Text } from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { IconAlignBoxBottomCenter, IconApps } from '@tabler/icons';

import { LineChart, StackedBarChart, PieChart } from '../charts';
import { GraphWrapper, InfoCard } from '@/shared/components';
import { ClientHomepageTabsProps, IProjectGeneralInfo } from '@/types/client-homepage';
import { pieChartLabels } from '@/constants/client-homepage';
import {
  checkEnterpriseTabShowConditions,
  checkProjectTabShowConditions,
  checkTabShowConditions
} from '../helpers';

const ClientHomepageTabs: React.FC<ClientHomepageTabsProps> = ({
  enterpriseRiskGrowthByMonth,
  enterpriseGrowthByChartData,
  projectRiskGrowthByMonth,
  projectGrowthByChartData,
  enterprisePieChart,
  projectPieChart,
  enterpriseRiskStatusTilesData,
  enterpriseRiskEventTilesData,
  enterpriseRiskApprovalStatusTilesData,
  enterpriseGeneralInformationTilesData,
  projectRiskStatusTilesData,
  projectRiskApprovalStatusTilesData,
  projectRiskEventTilesData,
  projectGeneralInformationTilesData,
  // checkEnterpriseAccess,
  // checkProjectAccess,
  // checkOnlyGeneralUser,
  // checkAccessForTab,
  checkGrowthByChart,
  enterprisePieChartAllData,
  projectPieChartAllData,
  checkCondition
}) => {
  const StyledTabs = (props: TabsProps) => {
    return (
      <Tabs
        // defaultValue={checkAccessForTab()}
        unstyled
        styles={(theme) => ({
          tab: {
            ...theme.fn.focusStyles(),
            backgroundColor: theme.colorScheme === 'dark' ? theme.colors.dark[6] : theme.white,
            width: '100%',
            color: theme.colorScheme === 'dark' ? theme.colors.dark[0] : theme.colors.gray[9],
            border: `1px solid ${
              theme.colorScheme === 'dark' ? theme.colors.dark[6] : theme.colors.gray[4]
            }`,
            padding: `${theme.spacing.xs}px ${theme.spacing.md}px`,
            cursor: 'pointer',
            fontSize: theme.fontSizes.sm,
            display: 'flex',
            alignItems: 'center',
            marginTop: '50px',

            '&:disabled': {
              opacity: 0.5,
              cursor: 'not-allowed'
            },

            '&:not(:first-of-type)': {
              borderLeft: 0
            },

            '&[data-active]': {
              backgroundColor: theme.colors.blue[7],
              borderColor: theme.colors.blue[7],
              color: theme.white
            }
          },

          tabIcon: {
            marginRight: theme.spacing.xs,
            display: 'flex',
            alignItems: 'center'
          },

          tabsList: {
            display: 'flex'
          }
        })}
        {...props}
      />
    );
  };

  const filteredEnterprisePieCharts = enterprisePieChartAllData?.enterprisePieChart.filter(
    (arr: Number[]) => !arr.every((element) => element === 0)
  );

  const filteredProjectPieCharts = projectPieChartAllData?.projectPieChart.filter(
    (arr: Number[]) => !arr.every((element) => element === 0)
  );

  return (
    <StyledTabs>
      {true && (
        <Tabs.List>
          <Tabs.Tab value="enterprise" icon={<IconApps size={16} />}>
            Enterprise Risk
          </Tabs.Tab>
          <Tabs.Tab value="project" icon={<IconAlignBoxBottomCenter size={16} />}>
            Project Risk
          </Tabs.Tab>
        </Tabs.List>
      )}
      {true && (
        <Tabs.Panel value="enterprise">
          <Box mt={50} mb={8}>
            <Text fw={500}>Enterprise Risk Status</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Following are your enterprise risk status entry tiles. Click on a tile to go to
              associated list.
            </Text>
            <Grid>
              {enterpriseRiskStatusTilesData &&
                enterpriseRiskStatusTilesData.map((card: IProjectGeneralInfo, index: number) => (
                  <Grid.Col key={index} sm={3} span={6}>
                    <InfoCard {...card} />
                  </Grid.Col>
                ))}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Enterprise Risk Event</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Following are your enterprise risk event entry tiles. Click on a tile to go to
              associated list.
            </Text>
            <Grid>
              {enterpriseRiskEventTilesData &&
                enterpriseRiskEventTilesData.map((card: IProjectGeneralInfo, index: number) => (
                  <Grid.Col key={index} sm={3} span={6}>
                    <InfoCard {...card} />
                  </Grid.Col>
                ))}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Enterprise Risk Approval Status</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Following are your enterprise risk approval status entry tiles. Click on a tile to go
              to associated list.
            </Text>
            <Grid>
              {enterpriseRiskApprovalStatusTilesData &&
                enterpriseRiskApprovalStatusTilesData.map(
                  (card: IProjectGeneralInfo, index: number) => (
                    <Grid.Col key={index} sm={3} span={6}>
                      <InfoCard {...card} />
                    </Grid.Col>
                  )
                )}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Enterprise General Information</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Following are your enterprise general information entry tiles. Click on a tile to go
              to associated list.
            </Text>
            <Grid>
              {enterpriseGeneralInformationTilesData &&
                enterpriseGeneralInformationTilesData.map(
                  (card: IProjectGeneralInfo, index: number) => (
                    <Grid.Col key={index} sm={3} span={6}>
                      <InfoCard {...card} />
                    </Grid.Col>
                  )
                )}
            </Grid>
          </Card>
          {checkCondition(enterprisePieChart) ? (
            <Carousel
              slideSize="33.333333%"
              slideGap="sm"
              breakpoints={[
                { maxWidth: 'md', slideSize: '50%' },
                { maxWidth: 'sm', slideSize: '100%', slideGap: 0 }
              ]}
              loop
              align="start"
              style={{ margin: '50px 0 50px 0' }}
            >
              {filteredEnterprisePieCharts.map((chartArr: number[], index: number) => (
                <>
                  <Carousel.Slide key={index}>
                    <GraphWrapper
                      title={enterprisePieChartAllData?.enterprisePieChartInfo[index]?.name}
                      content={enterprisePieChartAllData?.enterprisePieChartInfo[index]?.title}
                    >
                      <Box px={4} pb={24}>
                        <PieChart
                          labels={pieChartLabels}
                          datasets={[
                            {
                              data: chartArr,
                              backgroundColor: [
                                'rgba(114, 206, 100, 0.5)',
                                'rgba(99, 185, 255, 0.5)',
                                'rgba(23, 142, 207, 0.5)',
                                'rgba(177, 216, 57, 0.5)',
                                'rgba(230, 171, 20, 0.5)'
                              ]
                            }
                          ]}
                        />
                      </Box>
                      <Text size="xs" color="#666666" mt={8} mb={8}>
                        {enterprisePieChartAllData?.enterprisePieChartInfo[index]?.content}
                      </Text>
                    </GraphWrapper>
                  </Carousel.Slide>
                </>
              ))}
            </Carousel>
          ) : (
            <Grid mt={50} mb={50}>
              {filteredEnterprisePieCharts.map((chartArr: number[], index: number) => (
                <>
                  <Grid.Col sm={4} span={12}>
                    <GraphWrapper
                      title={enterprisePieChartAllData?.enterprisePieChartInfo[index]?.name}
                      content={enterprisePieChartAllData?.enterprisePieChartInfo[index]?.title}
                    >
                      <Box px={4} pb={24}>
                        <PieChart
                          labels={pieChartLabels}
                          datasets={[
                            {
                              data: chartArr,
                              backgroundColor: [
                                'rgba(114, 206, 100, 0.5)',
                                'rgba(99, 185, 255, 0.5)',
                                'rgba(23, 142, 207, 0.5)',
                                'rgba(177, 216, 57, 0.5)',
                                'rgba(230, 171, 20, 0.5)'
                              ]
                            }
                          ]}
                        />
                      </Box>
                      <Text size="xs" color="#666666" mt={8} mb={8}>
                        {enterprisePieChartAllData?.enterprisePieChartInfo[index]?.content}
                      </Text>
                    </GraphWrapper>
                  </Grid.Col>
                </>
              ))}
            </Grid>
          )}
          <Grid>
            {checkGrowthByChart(enterpriseRiskGrowthByMonth) ? (
              <Grid.Col lg={4} span={12}>
                <GraphWrapper title="Risk Growth" content="See total risks by each month">
                  <LineChart
                    labels={Object.keys(enterpriseRiskGrowthByMonth)}
                    datasets={[
                      {
                        label: ['Total'],
                        data: Object.values(enterpriseRiskGrowthByMonth),
                        borderColor: '#2ea8ff'
                      }
                    ]}
                  />
                  <Text size="xs" color="#666666" mt={8} mb={8}>
                    Risk growth throughout the year
                  </Text>
                </GraphWrapper>
              </Grid.Col>
            ) : (
              <Box></Box>
            )}
            {enterpriseGrowthByChartData.length ? (
              <Grid.Col lg={4} span={12}>
                <GraphWrapper
                  title="Growth by Category"
                  content="See total risks by category each month"
                >
                  <StackedBarChart growthByChartData={enterpriseGrowthByChartData} />
                  <Text size="xs" color="#666666" mt={8} mb={8}>
                    Risk growth throughout the year
                  </Text>
                </GraphWrapper>
              </Grid.Col>
            ) : (
              <Box></Box>
            )}
          </Grid>
        </Tabs.Panel>
      )}
      {true && (
        <Tabs.Panel value="project">
          <Box mt={50} mb={8}>
            <Text fw={500}>Project Risk Status</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Risk status entry tiles.
            </Text>
            <Grid>
              {projectRiskStatusTilesData &&
                projectRiskStatusTilesData.map((card: IProjectGeneralInfo, index: number) => (
                  <Grid.Col key={index} sm={3} span={6}>
                    <InfoCard {...card} />
                  </Grid.Col>
                ))}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Project Risk Event</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Risk event entry tiles.
            </Text>
            <Grid>
              {projectRiskEventTilesData &&
                projectRiskEventTilesData.map((card: IProjectGeneralInfo, index: number) => (
                  <Grid.Col key={index} sm={3} span={6}>
                    <InfoCard {...card} />
                  </Grid.Col>
                ))}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Project Risk Approval Status</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              Risk approval status entry tiles.
            </Text>
            <Grid>
              {projectRiskApprovalStatusTilesData &&
                projectRiskApprovalStatusTilesData.map(
                  (card: IProjectGeneralInfo, index: number) => (
                    <Grid.Col key={index} sm={3} span={6}>
                      <InfoCard {...card} />
                    </Grid.Col>
                  )
                )}
            </Grid>
          </Card>
          <Box mt={24} mb={8}>
            <Text fw={500}>Project General Information</Text>
          </Box>
          <Card p={16} sx={{ border: '1px solid #DADCE0' }}>
            <Text color="dimmed" mb={8}>
              General information entry tiles.
            </Text>
            <Grid>
              {projectGeneralInformationTilesData &&
                projectGeneralInformationTilesData.map(
                  (card: IProjectGeneralInfo, index: number) => (
                    <Grid.Col key={index} sm={3} span={6}>
                      <InfoCard {...card} />
                    </Grid.Col>
                  )
                )}
            </Grid>
          </Card>
          {checkCondition(projectPieChart) ? (
            <Carousel
              slideSize="33.333333%"
              slideGap="sm"
              breakpoints={[
                { maxWidth: 'md', slideSize: '50%' },
                { maxWidth: 'sm', slideSize: '100%', slideGap: 0 }
              ]}
              loop
              align="start"
              style={{ margin: '50px 0 50px 0' }}
            >
              {filteredProjectPieCharts.map((chartArr: number[], index: number) => (
                <>
                  <Carousel.Slide key={index}>
                    <GraphWrapper
                      title={projectPieChartAllData?.projectPieChartInfo[index]?.name}
                      content={projectPieChartAllData?.projectPieChartInfo[index]?.title}
                    >
                      <Box px={4} pb={24}>
                        <PieChart
                          labels={pieChartLabels}
                          datasets={[
                            {
                              data: chartArr,
                              backgroundColor: [
                                'rgba(114, 206, 100, 0.5)',
                                'rgba(99, 185, 255, 0.5)',
                                'rgba(23, 142, 207, 0.5)',
                                'rgba(177, 216, 57, 0.5)',
                                'rgba(230, 171, 20, 0.5)'
                              ]
                            }
                          ]}
                        />
                      </Box>
                      <Text size="xs" color="#666666" mt={8} mb={8}>
                        {projectPieChartAllData?.projectPieChartInfo[index]?.content}
                      </Text>
                    </GraphWrapper>
                  </Carousel.Slide>
                </>
              ))}
            </Carousel>
          ) : (
            <Grid mt={50} mb={50}>
              {filteredProjectPieCharts.map((chartArr: number[], index: number) => (
                <>
                  <Grid.Col sm={4} span={12}>
                    <GraphWrapper
                      title={projectPieChartAllData?.projectPieChartInfo[index]?.name}
                      content={projectPieChartAllData?.projectPieChartInfo[index]?.title}
                    >
                      <Box px={4} pb={24}>
                        <PieChart
                          labels={pieChartLabels}
                          datasets={[
                            {
                              data: chartArr,
                              backgroundColor: [
                                'rgba(114, 206, 100, 0.5)',
                                'rgba(99, 185, 255, 0.5)',
                                'rgba(23, 142, 207, 0.5)',
                                'rgba(177, 216, 57, 0.5)',
                                'rgba(230, 171, 20, 0.5)'
                              ]
                            }
                          ]}
                        />
                      </Box>
                      <Text size="xs" color="#666666" mt={8} mb={8}>
                        {projectPieChartAllData?.projectPieChartInfo[index]?.content}
                      </Text>
                    </GraphWrapper>
                  </Grid.Col>
                </>
              ))}
            </Grid>
          )}
          <Grid>
            {checkGrowthByChart(projectRiskGrowthByMonth) ? (
              <Grid.Col lg={4} span={12}>
                <GraphWrapper title="Risk Growth" content="See total risks by each month">
                  <LineChart
                    labels={Object.keys(projectRiskGrowthByMonth)}
                    datasets={[
                      {
                        label: ['Total'],
                        data: Object.values(projectRiskGrowthByMonth),
                        borderColor: '#2ea8ff'
                      }
                    ]}
                  />
                  <Text size="xs" color="#666666" mt={8} mb={8}>
                    Risk growth throughout the year
                  </Text>
                </GraphWrapper>
              </Grid.Col>
            ) : (
              <Box></Box>
            )}
            {projectGrowthByChartData.length ? (
              <Grid.Col lg={4} span={12}>
                <GraphWrapper
                  title="Growth by Category"
                  content="See total risks by category each month"
                >
                  <StackedBarChart growthByChartData={projectGrowthByChartData} />
                  <Text size="xs" color="#666666" mt={8} mb={8}>
                    Risk growth throughout the year
                  </Text>
                </GraphWrapper>
              </Grid.Col>
            ) : (
              <Box></Box>
            )}
          </Grid>
        </Tabs.Panel>
      )}
    </StyledTabs>
  );
};

export default ClientHomepageTabs;
