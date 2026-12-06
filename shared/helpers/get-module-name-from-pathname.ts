import { capitalizeFirstLetter } from './capitalize-first-letter';

export const getModuleFromPathname = (pathname: string) => {
  const title = pathname.split('/')[1];
  if (title.includes('-')) {
    const splittedTitle = title.split('-');
    return capitalizeFirstLetter(splittedTitle[0]) +" "+ capitalizeFirstLetter(splittedTitle[1]);
  }
  return capitalizeFirstLetter(title);
};
