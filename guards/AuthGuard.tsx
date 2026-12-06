import React, { useEffect } from 'react';
import { useRouter } from 'next/router';

import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import { checkJwtExpiration } from '@/components/helpers';
import { clearAuth, updateAuth } from '@/redux/slices/AuthSlice';
import { LoadingOverlay } from '@mantine/core';

export const AuthGuard = ({ children }: any) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!auth.dispatched) {
      const jwtToken = localStorage.getItem('jwtToken');
      if (!jwtToken && router.pathname !== '/login') {
        dispatch(clearAuth());
        router.push('/login');
      } else if (jwtToken && !auth.user) {
        const expired = !checkJwtExpiration(jwtToken);
        if (expired && router.pathname !== '/login') {
          dispatch(clearAuth());
          router.push('/login');
        } else {
          dispatch(updateAuth(jwtToken));
        }
      }
    } else {
      const jwtToken = localStorage.getItem('jwtToken');
      if (!jwtToken) {
        dispatch(clearAuth());
        router.push('/login');
      } else {
        const expired = !checkJwtExpiration(jwtToken);
        if (expired && router.pathname !== '/login') {
          dispatch(clearAuth());
          router.push('/login');
        }
      }
    }
  }, [router.pathname]);

  if (auth.loading) {
    return (
      <>
        <LoadingOverlay visible />
      </>
    );
  }
  if (auth.dispatched && !auth.user) {
    return (
      <>
        <LoadingOverlay visible />
      </>
    );
  } else return <>{children}</>;
};
