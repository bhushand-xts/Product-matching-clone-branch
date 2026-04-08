import React from 'react';
import { CircularProgress, Stack, Typography } from '@mui/material';
import { AuthLayout } from '../features/auth/LoginForm';

export default function LoadingPage({
  eyebrow = 'Loading',
  title = 'Please wait.',
  subtitle = 'We are preparing the secure experience.',
  message = 'Loading...',
  children,
}) {
  return (
    <AuthLayout eyebrow={eyebrow} title={title} subtitle={subtitle} formTitle="Loading">
      {children ? (
        children
      ) : (
        <Stack spacing={2} className="auth-form">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <CircularProgress size={20} />
            <Typography variant="body2">{message}</Typography>
          </Stack>
        </Stack>
      )}
    </AuthLayout>
  );
}
