import React from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../features/auth/LoginForm';
import { appRoutes } from '../constants/routes';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout eyebrow="404" title="Page not found." subtitle="The page you requested does not exist in this demo." formTitle="Navigation">
      <Stack spacing={2} className="auth-form">
        <Typography variant="body2" color="text.secondary">
          We can take you back to the main login flow.
        </Typography>
        <Button variant="contained" onClick={() => navigate(appRoutes.home, { replace: true })}>
          GO HOME
        </Button>
      </Stack>
    </AuthLayout>
  );
}
