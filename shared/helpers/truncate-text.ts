export const truncateText = (text: string, maxLength: number = 100) => {
  if (text?.length > maxLength) {
    return text.substring(0, maxLength) + '...';
  }
  return text;
};
