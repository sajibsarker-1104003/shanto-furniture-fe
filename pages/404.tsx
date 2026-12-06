import icon from '@/assets/404error.png';
import { Layout } from '@/layouts';
import {
  StyledBox2,
  StyledBox3,
  StyledButton2,
  StyledContainer,
  StyledPaper,
  StyledText2,
  StyledText3,
  StyledText4
} from '@/styles/error.styles';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React from 'react';

const Custom404: React.FC = () => {
  const router = useRouter();
  const handleButtonClick = () => {
    router.back();
  };
  return (
    <Layout both>
      <StyledContainer>
        <StyledPaper>
          <StyledText2>404 Error</StyledText2>
          <StyledBox2>
            <Image src={icon} alt="Error Image" width={128} height={128} />
          </StyledBox2>
          <StyledBox3>
            <StyledText3>Page Not Found</StyledText3>
            <StyledText4>
              Oops! Seems like you tried to access a non-existent page. Click the button below in
              order to return to the homepage again.
            </StyledText4>
          </StyledBox3>
          <StyledButton2 onClick={handleButtonClick}>Go Back</StyledButton2>
        </StyledPaper>
      </StyledContainer>
    </Layout>
  );
};

export default Custom404;
