import React, { useEffect, useState } from 'react';
import { Alert, Button, Stack } from '@mui/material';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { authRequestFailure, authRequestStart, authRequestSuccess } from '../store/authStore';
import { completeHostedLogin } from '../services/authService';
import { appRoutes } from '../constants/routes';
import LoadingPage from './LoadingPage';

export default function AuthCallback() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const exchangeCode = async () => {
      dispatch(authRequestStart());

      try {
        const session = await completeHostedLogin(location.search);
        if (!active) {
          return;
        }

        dispatch(authRequestSuccess(session));
        navigate(appRoutes.contentGallery, { replace: true });
      } catch (callbackError) {
        if (!active) {
          return;
        }

        const message = callbackError.message || 'Unable to complete Cognito sign-in.';
        setError(message);
        dispatch(authRequestFailure(message));
      }
    };

    exchangeCode();

    return () => {
      active = false;
    };
  }, [dispatch, location.search, navigate]);

  if (!error) {
    return (
      <LoadingPage
        eyebrow="Cognito Callback"
        title="Finishing your sign-in."
        subtitle="We are exchanging the Cognito authorization code for a session."
        message="Completing secure sign-in..."
      />
    );
  }

  return (
    <LoadingPage eyebrow="Cognito Callback" title="Sign-in failed." subtitle="The Cognito callback could not be completed." message="Review the error below.">
      <Stack spacing={2} className="auth-form">
        <Alert severity="error">{error}</Alert>
        <Button variant="contained" onClick={() => navigate(appRoutes.login, { replace: true })}>
          BACK TO LOGIN
        </Button>
      </Stack>
    </LoadingPage>
  );
}
