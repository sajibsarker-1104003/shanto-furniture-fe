import { Box, Center } from '@mantine/core';
import { useRouter } from 'next/router';

import { IInfoCardProps } from './info-card-types';
import { useAppSelector } from '@/redux/hooks';
import {
  StyledCardContent,
  StyledCardData,
  StyledCardTitle,
  StyledInfoCardWrapper
} from './Info-card.styles';

export const InfoCard = ({
  logo,
  data,
  title,
  order,
  bgColor,
  pageRoute,
  textColor
}: IInfoCardProps) => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const router = useRouter();
  const currentPath = router.pathname;
  const { asPath } = router;

  const handleJumpToThePage = (route: any) => {
    if (route && currentPath === '/admin/dashboard') {
      router.push(route);
    }
  };

  const checkDataType = (value: string | number | undefined | null): string | number => {
    if (typeof value === 'string') {
      return value;
    } else if (typeof value === 'number') {
      return parseFloat(value.toFixed(2));
    } else {
      return 0;
    }
  };

  return (
    <StyledInfoCardWrapper onClick={() => handleJumpToThePage(pageRoute)}>
      {/*@ts-ignore*/}
      <StyledCardContent
        bgcolor={colorScheme === 'dark' ? '#44bdde78' : '#8AB4F8'}
        textcolor={colorScheme === 'dark' ? 'inherit' : (textColor as string)}
      >
        <Box>
          <Center>{logo}</Center>
          <Center>
            <StyledCardData>{checkDataType(data)}</StyledCardData>
          </Center>
          <Center>
            <StyledCardTitle>{title}</StyledCardTitle>
          </Center>
        </Box>
      </StyledCardContent>
    </StyledInfoCardWrapper>
  );
};
