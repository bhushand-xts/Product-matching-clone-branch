import React from 'react';
import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import kervLogo from '../assets/kerv-logo.svg';

export default function AccessPortal() {
  const navigate = useNavigate();

  return (
    <AuthShell
      eyebrow="Sales Demo Access"
      title="Private demo, polished handoff."
      subtitle="This experience is intended to sit behind CloudFront HTTP Basic Auth. Once the shared credentials are accepted at the edge, users land here and can continue directly into the demo."
      formTitle="Access Model"
      logoImage={{ src: kervLogo, alt: 'Kerv logo' }}
      showHeroBranding={false}
      footer={
        <Typography variant="body2">
          Recommended client setup: one shared demo username and password stored in LastPass, enforced by a CloudFront Function with `401 Unauthorized`.
        </Typography>
      }
    >
      <Stack spacing={2.5} className="auth-form">
        <Alert severity="info">
          No in-app login, registration, Cognito token flow, or database-backed session is required when CloudFront handles access control first.
        </Alert>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip label="CloudFront Basic Auth" />
          <Chip label="Frontend-only demo" />
          <Chip label="No KERV DB dependency" />
        </Stack>

        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Shared credentials should live in the CloudFront Function, not in the React app. The app only presents a clean demo landing page after authentication succeeds.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Asset delivery can continue from S3 using a separate upload-only IAM user, exactly as the client described.
          </Typography>
        </Box>

        <Button type="button" variant="contained" fullWidth onClick={() => navigate('/dashboard')}>
          OPEN SALES DEMO
        </Button>
      </Stack>
    </AuthShell>
  );
}
