import React from 'react';
import { useRouter } from 'next/router';

import { facebookIconSvg, twitterIconSvg, linkedinIconSvg, googleIconSvg } from '../assets';

const registration = () => {
  const router = useRouter();
  const pathname = router.pathname;

  const handleSignInUpPopUp = () => {
    router.push('/login');
  };

  const handleCreateUser = (e: React.SyntheticEvent) => {
    e.preventDefault();

    const target = e.target as typeof e.target & {
      email: { value: string };
      password: { value: string };
      confirmpassword: { value: string };
    };

    const email = target.email.value;
    const password = target.password.value;
    const confirmpassword = target.confirmpassword.value;

  };
  return (
    <div className="login_reg_body">
      <div
        className={`${pathname === '/login' ? 'main_container' : ''} ${
          pathname === '/registration' ? 'sign-up-mode main_container' : ''
        }`}
      >
        <div className="forms-container">
          <div className="signin-signup">
            <form className="sign-up-form" onSubmit={handleCreateUser}>
              <h2 className="signUp_title">Sign up</h2>
              <div className="input-field">
                <i>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
                    <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
                  </svg>
                </i>
                <input type="email" name="email" placeholder="Email" required />
              </div>
              <div className="input-field">
                <i>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                      clipRule="evenodd"
                    />
                  </svg>
                </i>
                <input type="password" name="password" placeholder="New password" required />
              </div>
              <div className="input-field">
                <i>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                      clipRule="evenodd"
                    />
                  </svg>
                </i>
                <input
                  type="password"
                  name="confirmpassword"
                  placeholder="Re-type new password"
                  required
                />
              </div>
              <input type="submit" className="common_btn" value="Sign up" />
              <p className="social-text">Or Sign up with social platforms</p>
              <div className="social-media">
                <a href="#" className="social-icon">
                  <i>
                    <img src={facebookIconSvg.src} style={{ width: '20px' }} alt="" />
                  </i>
                </a>
                <a href="#" className="social-icon">
                  <i>
                    <img src={twitterIconSvg.src} style={{ width: '20px' }} alt="" />
                  </i>
                </a>
                <a href="#" className="social-icon">
                  <i>
                    <img src={googleIconSvg.src} style={{ width: '20px' }} alt="" />
                  </i>
                </a>
                <a href="#" className="social-icon">
                  <i>
                    <img src={linkedinIconSvg.src} style={{ width: '20px' }} alt="" />
                  </i>
                </a>
              </div>
            </form>
          </div>
        </div>

        <div className="panels-container">
          <div className="panel left-panel"></div>
          <div className="panel right-panel">
            <div className="form_content">
              <h3 style={{ margin: '0' }}>One of us ?</h3>
              <p style={{ margin: '0' }}>
                You already have an account? Please Sign-In with your authorized email and password.
              </p>
              <button
                className="common_btn transparent mx-1"
                onClick={handleSignInUpPopUp}
                id="sign-in-btn"
                style={{ marginRight: '0.3rem' }}
              >
                Sign in
              </button>
              <button
                className="common_btn transparent mx-1"
                onClick={() => router.push('/')}
                id="sign-up-btn"
                style={{ marginLeft: '0.3rem' }}
              >
                Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default registration;
