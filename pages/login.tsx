import {
  Box,
  Button,
  Text,
  Anchor,
  LoadingOverlay,
  Center,
  Group
} from '@mantine/core';
import { isEmail, useForm } from '@mantine/form';
import { IconMail, IconLock } from '@tabler/icons';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { clearAuth, loginUser, updateAuth } from '@/redux/slices/AuthSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { StyledPasswordInput, StyledTextInput } from '@/shared/components';
import {
  StyledLoginCard,
  StyledLoginWrapperBox,
  StyledLoginGridWrapper,
  StyledLoginRightBox
} from '@/styles/login.styles';
import { checkJwtExpiration } from '@/components/helpers';

/* -------------------------------------------------------------------------- */
/*  FurnitureMill theme — wood/brown                                          */
/* -------------------------------------------------------------------------- */
const FURNITURE_PRIMARY = '#2E7D32';       // primary
const FURNITURE_PRIMARY_LIGHT = '#43A047'; // hover
const FURNITURE_PRIMARY_DARK = '#1B5E20';  // active / dark border
const FURNITURE_PRIMARY_SOFT = '#A5D6A7';  // light accents

const LoginForm = () => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Surface Redux errors                                              */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (auth.dispatched && auth.error) {
      setError(auth.error);
      setLoading(false);
    }
  }, [auth.dispatched, auth.error]);

  /* ------------------------------------------------------------------ */
  /*  Redirect once logged in                                           */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (auth.dispatched && auth.user) {
      setLoading(false);
      if (auth.user) {
        router.push('/admin');
      }
    }
  }, [auth.dispatched, auth.user, router]);

  /* ------------------------------------------------------------------ */
  /*  Restore session from localStorage                                 */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (!auth.dispatched) {
      const jwtToken = localStorage.getItem('jwtToken');
      if (jwtToken && !auth.user) {
        const expired = !checkJwtExpiration(jwtToken);
        if (expired && router.pathname !== '/login') {
          dispatch(clearAuth());
        } else {
          dispatch(updateAuth(jwtToken));
        }
      }
    }
  }, [router.pathname]);

  /* ------------------------------------------------------------------ */
  /*  Form                                                              */
  /* ------------------------------------------------------------------ */
  interface ILogin {
    email: string;
    password: string;
  }

  const form = useForm<ILogin>({
    initialValues: {
      email: '',
      password: ''
    },
    validate: {
      email: isEmail('Enter a valid email'),
      password: (pass: string) =>
        pass.trim().length >= 8 ? null : 'Password must be at least 8 characters long'
    }
  });

  /* ------------------------------------------------------------------ */
  /*  Submit                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = () => {
    setError(null);
    setLoading(true);
    dispatch(loginUser(form.values));
  };

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <StyledLoginWrapperBox>
      <StyledLoginGridWrapper>
        <StyledLoginRightBox>
          {/* @ts-ignore */}
          <Box>
            <Text
              fw={600}
              mb={8}
              sx={{ color: colorScheme === 'dark' ? FURNITURE_PRIMARY_SOFT : FURNITURE_PRIMARY }}
            >
              Log Into FurnitureMill
            </Text>

            {/*@ts-ignore*/}
            <StyledLoginCard
              p={20}
              sx={
                colorScheme === 'dark'
                  ? { border: `1px solid ${FURNITURE_PRIMARY_DARK}` }
                  : { border: `1px solid ${FURNITURE_PRIMARY_SOFT}` }
              }
            >
              <LoadingOverlay visible={loading || auth.loading} />

              <form onSubmit={form.onSubmit(handleSubmit)}>
                <Text color="dimmed" mb={16}>
                  Please enter your email and password.
                </Text>

                <StyledTextInput
                  icon={<IconMail color={FURNITURE_PRIMARY} />}
                  placeholder="Enter your Email"
                  label="Email"
                  my={10}
                  withAsterisk
                  styles={{
                    input: { '&:focus': { borderColor: FURNITURE_PRIMARY } }
                  }}
                  {...form.getInputProps('email')}
                />

                <StyledPasswordInput
                  icon={<IconLock color={FURNITURE_PRIMARY} />}
                  placeholder="Password"
                  label="Password"
                  withAsterisk
                  my={10}
                  styles={{
                    input: { '&:focus': { borderColor: FURNITURE_PRIMARY } }
                  }}
                  {...form.getInputProps('password')}
                />

                <Button
                  type="submit"
                  w="100%"
                  mt={20}
                  mb={5}
                  sx={{
                    backgroundColor: FURNITURE_PRIMARY,
                    '&:hover': { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                    '&:active': { backgroundColor: FURNITURE_PRIMARY_DARK }
                  }}
                >
                  Log In
                </Button>

                {error && (
                  <Center>
                    <Text my={10} fw="bold" c="red" fz="xs">
                      {error}
                    </Text>
                  </Center>
                )}

              </form>
            </StyledLoginCard>
          </Box>
        </StyledLoginRightBox>
      </StyledLoginGridWrapper>
    </StyledLoginWrapperBox>
  );
};

export default LoginForm;