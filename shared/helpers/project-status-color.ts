export const getProjectStatusColor = (status: string) => {
  switch (status) {
    case 'initiated':
      return 'blue';
    case 'in_execution':
      return 'yellow';
    case 'completed':
      return 'green';
    case 'inactive':
      return 'gray';
    case 'cancelled':
      return 'red';
    default:
      return 'gray';
  }
};
