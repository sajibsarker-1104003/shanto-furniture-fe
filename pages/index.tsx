import { useAppSelector } from '@/redux/hooks';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

const Home: NextPage = () => {
  const router = useRouter();
  const auth = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (auth.user) {
      router.push('/admin');
    }
    router.push('/login');
  }, [auth]);

  return <div className="min-h-screen "></div>;
};

export default Home;
