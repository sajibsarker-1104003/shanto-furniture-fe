function toTrainCase(str: string) {
  const words = str.split(' ');
  return words.map((word) => word.toLowerCase()).join('_');
}

const flattenData = (item: any, parentKey = ''): { key: string; value: any }[] => {
  if (item === null || typeof item === 'undefined') {
    return [];
  }

  return Object.entries(item).reduce((acc: { key: string; value: any }[], [key, value]) => {
    const newKey = parentKey ? `${parentKey}.${key}` : key;
    if (typeof value === 'object' && !Array.isArray(value)) {
      acc.push(...flattenData(value, newKey));
    } else {
      acc.push({ key: newKey, value });
    }
    return acc;
  }, []);
};

const convertToCsv = (data: any[]): string => {
  const flattenedData: { key: string; value: any }[][] = data.map((item) => flattenData(item));

  const headerSet = new Set(flattenedData.flat().map((item) => item.key));
  const headers = Array.from(headerSet);
  const headerRow = headers.join(',');

  const rows = flattenedData.map((item) =>
    headers.map((header) => (item.find((i) => i.key === header) || {}).value).join(',')
  );

  return [headerRow, ...rows].join('\n');
};

export const filterRecords = (records: any[], filterText: string) => {
  if (filterText === '') {
    return records;
  }

  return records.filter((record) =>
    Object.values(record).some((value) => {
      if (value instanceof Array) {
        return value.some((v) => {
          if (v && typeof v === 'object') {
            return Object.values(v).some(
              (vv) =>
                String(vv).trim().toLowerCase().includes(filterText.trim().toLowerCase()) ||
                String(vv)
                  .trim()
                  .toLowerCase()
                  .includes(toTrainCase(filterText.trim().toLowerCase()))
            );
          }
          return (
            String(v).trim().toLowerCase().includes(filterText.trim().toLowerCase()) ||
            String(v).trim().toLowerCase().includes(toTrainCase(filterText.trim().toLowerCase()))
          );
        });
      } else if (value && typeof value === 'object') {
        return Object.values(value).some(
          (v) =>
            String(v).trim().toLowerCase().includes(filterText.trim().toLowerCase()) ||
            String(v).trim().toLowerCase().includes(toTrainCase(filterText.trim().toLowerCase()))
        );
      }
      return (
        String(value).trim().toLowerCase().includes(filterText.trim().toLowerCase()) ||
        String(value).trim().toLowerCase().includes(toTrainCase(filterText.trim().toLowerCase()))
      );
    })
  );
};

export const downloadCsv = (records: any, fileName: string) => {
  const csv = convertToCsv(records);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
