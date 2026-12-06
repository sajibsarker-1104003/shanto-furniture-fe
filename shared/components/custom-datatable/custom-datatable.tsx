import sortBy from 'lodash/sortBy';
import React, { useEffect, useState } from 'react';
import { DataTable, DataTableSortStatus } from 'mantine-datatable';
import { Box, Button, Card, Flex, Grid, Text, TextInput, Tooltip } from '@mantine/core';
import { IconDownload, IconSearch } from '@tabler/icons';

export interface ICustomDatatable {
  pageSize: number;
  columns: any[];
  tableData: any[];
  tableTitle?: string;
  tableContent: string;
  cellClickHandler?: any;
  resetClicked?: any;
  tableName: string;
}

import { downloadCsv, filterRecords } from './custom-datatable-helpers';
import { useAppSelector } from '@/redux/hooks';
import { StyledSelect } from '@/shared/components';

export const CustomDatatable = ({
  pageSize,
  columns,
  tableData,
  tableTitle,
  tableContent,
  cellClickHandler,
  resetClicked,
  tableName
}: ICustomDatatable) => {
  const defaultSerialNumberColumn = {
    accessor: 'sn',
    title: 'Serial Number',
    width: '150px',
    sortable: true
  };
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const [page, setPage] = useState(1);
  const [customPageSize, setCustomPageSize] = useState(pageSize);
  const [records, setRecords] = useState(
    tableData.map((item, index) => ({ ...item, sn: index + 1 })).slice(0, customPageSize)
  );
  const [query, setQuery] = useState('');
  const [columnsState, setColumnsState] = useState([...columns]);
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: 'sn',
    direction: 'asc'
  });
  const recordsPerPageData = ['5', '10', '20', '30', '50', '100', 'All Records'];

  useEffect(() => {
    const from = (page - 1) * customPageSize;
    const to = from + customPageSize;
    setRecords(tableData.map((item, index) => ({ ...item, sn: index + 1 })).slice(from, to));
  }, [page]);

  useEffect(() => {
    const data = sortBy(
      tableData.map((item, index) => ({ ...item, sn: index + 1 })),
      sortStatus.columnAccessor
    );
    const from = (page - 1) * customPageSize;
    const to = from + customPageSize;

    setRecords(
      sortStatus.direction === 'desc' ? data.reverse().slice(from, to) : data.slice(from, to)
    );
  }, [sortStatus]);

  useEffect(() => {
    setRecords(
      tableData.map((item, index) => ({ ...item, sn: index + 1 })).slice(0, customPageSize)
    );
  }, [tableData]);

  useEffect(() => {
    setColumnsState([...columns]);
  }, [columns]);

  useEffect(() => {
    const data = filterRecords(
      tableData.map((item, index) => ({ ...item, sn: index + 1 })),
      query
    );
    setRecords(data.slice(0, customPageSize));
  }, [query]);

  const clearSearch = () => {
    setQuery('');
    setRecords(
      tableData.map((item, index) => ({ ...item, sn: index + 1 })).slice(0, customPageSize)
    );
    setSortStatus({
      columnAccessor: 'sn',
      direction: 'asc'
    });
  };

  const resetDataTable = async () => {
    clearSearch();
    await resetClicked();
  };

  const changeRecordsPerPage = (value: string) => {
    if (value === 'All Records') {
      setCustomPageSize(tableData.length);
      setRecords(tableData.map((item, index) => ({ ...item, sn: index + 1 })));
    } else {
      setCustomPageSize(parseInt(value));
      setRecords(
        tableData.map((item, index) => ({ ...item, sn: index + 1 })).slice(0, parseInt(value))
      );
    }
  };

  return (
    <Box>
      <Text fw={500} mb={8}>
        {tableTitle}
      </Text>
      <Card
        sx={
          colorScheme === 'dark'
            ? { border: '1px solid #ebecef45' }
            : { border: '1px solid #DADCE0' }
        }
      >
        <Text color="dimmed" mb={24}>
          {tableContent}
        </Text>
        <Grid mb={10} align="center">
          <Grid.Col py={0} sm={2} span={4}>
            <StyledSelect
              label={'Records per page'}
              data={recordsPerPageData}
              value={
                customPageSize === tableData.length ? 'All Records' : customPageSize.toString()
              }
              onChange={changeRecordsPerPage}
            />
          </Grid.Col>
          <Grid.Col sm={7.8} span={12}>
            <TextInput
              mt={15}
              icon={<IconSearch size={16} />}
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              height="100%"
              placeholder="Search Item"
            />
          </Grid.Col>
          <Grid.Col sm={2.2} span={12}>
            <Flex gap={10} mt={15} align="flex-end" justify="flex-end">
              <Button onClick={clearSearch} fullWidth radius={0}>
              Submit
              </Button>
              {resetClicked && (
                <Button onClick={resetDataTable} fullWidth radius={0}>
                  Reset
                </Button>
              )}
              {tableData.length > 0 && (
                <Tooltip label="Download Data" withArrow>
                  <Box onClick={() => downloadCsv(records, tableName)} sx={{ cursor: 'pointer' }}>
                    <IconDownload color="#868e96" />
                  </Box>
                </Tooltip>
              )}
            </Flex>
          </Grid.Col>
        </Grid>
        <Box sx={records.length === 0 ? { height: '300px' } : {}}>
          <DataTable
            sx={
              colorScheme === 'dark'
                ? { border: '1px solid #ebecef45' }
                : { border: '1px solid #DADCE0' }
            }
            withColumnBorders
            sortStatus={sortStatus}
            onSortStatusChange={setSortStatus}
            totalRecords={tableData.length}
            recordsPerPage={customPageSize}
            page={page}
            onPageChange={(p) => setPage(p)}
            columns={columnsState}
            records={records}
            rowClassName={(row) => 'hover-light-blue'}
            paginationText={({
              from,
              to,
              totalRecords
            }: {
              from: number;
              to: number;
              totalRecords: number;
            }) => (
              <>
                {from} - {to} of {totalRecords} records
              </>
            )}
            onCellClick={({ record, recordIndex, column, columnIndex }) => {
              if (!cellClickHandler) return;
              if (column.accessor !== 'action') {
                return cellClickHandler(record);
              }
            }}
          />
        </Box>
      </Card>
    </Box>
  );
};
