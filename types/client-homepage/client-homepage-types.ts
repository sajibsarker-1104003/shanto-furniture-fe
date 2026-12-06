export type CategoryData = {
  [key: string]: {
    [key: string]: number;
  };
};

export interface GrowthData {
  [key: string]: number;
}

export interface GrowthChart {
  overallGrowth: {
    [key: string]: GrowthData;
  };
}

export interface IGrowthByCategory {
  backgroundColor: string;
  data: object;
  label: string;
}

export interface ClientHomepageTabsProps {
  enterpriseRiskGrowthByMonth: GrowthData;
  enterpriseGrowthByChartData: IGrowthByCategory[];
  projectRiskGrowthByMonth: GrowthData;
  projectGrowthByChartData: IGrowthByCategory[];
  enterprisePieChart: any;
  projectPieChart: any;
  enterpriseRiskStatusTilesData: any[];
  enterpriseRiskEventTilesData: any[];
  enterpriseRiskApprovalStatusTilesData: any[];
  enterpriseGeneralInformationTilesData: any[];
  projectRiskStatusTilesData: any[];
  projectRiskApprovalStatusTilesData: any[];
  projectRiskEventTilesData: any[];
  projectGeneralInformationTilesData: any[];
  // checkEnterpriseAccess: () => Boolean;
  // checkProjectAccess: () => Boolean;
  // checkOnlyGeneralUser: () => Boolean;
  // checkAccessForTab: () => string;
  checkGrowthByChart: (obj: GrowthData) => Boolean;
  enterprisePieChartAllData: any;
  projectPieChartAllData: any;
  checkCondition: (arrayOfArrays: number[][]) => Boolean;
}

export interface IProjectGeneralInfo {
  title: string;
  data: number;
  textColor: string;
  bgColor: string;
}
