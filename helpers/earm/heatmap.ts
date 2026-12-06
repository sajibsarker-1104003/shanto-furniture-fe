export const getHeatmapBoxColor = (title: string) => {
  if (title === 'Minor') {
    return 'rgb(52 211 153)';
  } else if (title === 'Moderate') {
    return 'rgb(254 240 138)';
  } else if (title === 'Major') {
    return 'rgb(251 146 60)';
  }
  return 'rgb(239 68 68)';
};
