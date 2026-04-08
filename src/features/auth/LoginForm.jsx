import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import kervLogo from '../../assets/kerv-logo.svg';
import { authRequestComplete, authRequestFailure, authRequestStart, authRequestSuccess, clearError } from '../../store/authStore';
import { completeNewPassword, ensureValidSession, getCognitoConfigError, signInWithCredentials, startHostedLogin } from '../../services/authService';
import { appRoutes } from '../../constants/routes';

function KervMark({ compact = false }) {
  return (
    <Box className={compact ? 'kerv-mark kerv-mark--compact' : 'kerv-mark'} aria-hidden="true">
      <Box className="kerv-mark__circle">
        <Box className="kerv-mark__shape kerv-mark__shape--one" />
        <Box className="kerv-mark__shape kerv-mark__shape--two" />
        <Box className="kerv-mark__shape kerv-mark__shape--three" />
        <Box className="kerv-mark__shape kerv-mark__shape--four" />
      </Box>
    </Box>
  );
}

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  formTitle,
  footer,
  compactLogo,
  logoImage,
  brandName = (
    <>
      KERV <em>One</em>
    </>
  ),
  separateBrandName = false,
  showHeroBranding = true,
  solidBrandPanel = false,
  children,
}) {
  return (
    <Box className="auth-shell">
      <Box className="auth-card">
        <Box className="auth-card__panel auth-card__panel--form">
          <Stack spacing={4} className="auth-form-stack">
            <Stack spacing={2.5}>
              <Box className={separateBrandName ? 'auth-brand auth-brand--small auth-brand--separated' : 'auth-brand auth-brand--small'}>
                {compactLogo ? (
                  <Box className="auth-brand__image-wrap" aria-hidden="true">
                    <Box component="img" src={compactLogo.src} alt={compactLogo.alt} className="auth-brand__image" />
                  </Box>
                ) : logoImage ? (
                  <Box className="auth-brand__image-wrap" aria-hidden="true">
                    <Box component="img" src={logoImage.src} alt={logoImage.alt} className="auth-brand__image auth-brand__image--small" />
                  </Box>
                ) : (
                  <KervMark compact />
                )}
                <Typography component="span" className="auth-brand__text auth-brand__text--small">
                  {brandName}
                </Typography>
              </Box>

              <Stack spacing={1}>
                {eyebrow ? <Typography className="auth-eyebrow">{eyebrow}</Typography> : null}
                <Typography variant="h2" className="auth-title">
                  {title}
                </Typography>
                {subtitle ? <Typography className="auth-subtitle">{subtitle}</Typography> : null}
              </Stack>
            </Stack>

            <Stack spacing={2.5}>
              <Typography className="auth-form-title">{formTitle}</Typography>
              {children}
            </Stack>

            {footer ? <Box className="auth-footer">{footer}</Box> : null}
          </Stack>
        </Box>

        <Box
          className={
            solidBrandPanel ? 'auth-card__panel auth-card__panel--brand auth-card__panel--brand-solid' : 'auth-card__panel auth-card__panel--brand'
          }
        >
          <Stack spacing={5} alignItems="center" justifyContent="center" className="auth-brand-panel">
            {showHeroBranding ? (
              <>
                {logoImage ? (
                  <Box className="auth-brand__hero-image-wrap" aria-hidden="true">
                    <Box component="img" src={logoImage.src} alt={logoImage.alt} className="auth-brand__hero-image" />
                  </Box>
                ) : (
                  <KervMark />
                )}
                <Typography component="div" className="auth-brand__text auth-brand__text--hero">
                  {brandName}
                </Typography>
              </>
            ) : null}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

export default function LoginForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { error, isAuthenticated, loading } = useSelector((state) => state.auth);
  const [launching, setLaunching] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [newPassword, setNewPassword] = useState('');
  const [challengeState, setChallengeState] = useState(null);
  const configError = getCognitoConfigError();

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      dispatch(clearError());

      try {
        const session = await ensureValidSession();
        if (!active || !session) {
          return;
        }

        dispatch(authRequestSuccess(session));
      } catch (sessionError) {
        if (!active) {
          return;
        }

        dispatch(authRequestFailure(sessionError.message));
      }
    };

    hydrate();

    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(appRoutes.contentGallery, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSignIn = async () => {
    const username = form.email.trim();
    const password = form.password;

    if (!username || !password) {
      dispatch(authRequestFailure('Enter your email and password to continue.'));
      return;
    }

    setLaunching(true);
    dispatch(authRequestStart());

    try {
      const result = await signInWithCredentials(username, password);

      if (result.challengeName === 'NEW_PASSWORD_REQUIRED') {
        setChallengeState(result);
        dispatch(authRequestComplete());
        return;
      }

      dispatch(authRequestSuccess(result.session));
    } catch (loginError) {
      const message = loginError.message || 'Unable to sign in.';

      // Some Cognito app clients allow only managed login / hosted UI flows.
      if (message.includes('USER_PASSWORD_AUTH flow not enabled for this client')) {
        try {
          await startHostedLogin();
          return;
        } catch (hostedLoginError) {
          dispatch(authRequestFailure(hostedLoginError.message));
          return;
        }
      }

      dispatch(authRequestFailure(loginError.message));
    } finally {
      setLaunching(false);
    }
  };

  const handleCompleteNewPassword = async () => {
    if (!challengeState) {
      return;
    }

    if (!newPassword.trim()) {
      dispatch(authRequestFailure('Enter a new password to finish signing in.'));
      return;
    }

    dispatch(authRequestStart());

    try {
      const session = await completeNewPassword({
        username: challengeState.username,
        newPassword: newPassword.trim(),
        sessionToken: challengeState.challengeSession,
      });
      setChallengeState(null);
      setNewPassword('');
      dispatch(authRequestSuccess(session));
    } catch (passwordError) {
      dispatch(authRequestFailure(passwordError.message));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await handleSignIn();
  };

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  return (
    <Box className="prototype-login">
      <Box className="prototype-login__frame">
        <Box className="prototype-login__content">
          <Stack direction="row" alignItems="center" spacing={1.5} className="prototype-login__brand-row">
            <Box component="img" src={kervLogo} alt="Kerv logo" className="prototype-login__brand-logo" />
            <Typography component="div" className="prototype-login__brand-text">
              | Sales Demo Tool
            </Typography>
          </Stack>

          <Typography component="h1" className="prototype-login__headline">
            Welcome back!
            <br />
            Log in to your account.
          </Typography>

          <Box className="prototype-login__form-wrap">
            <Typography className="prototype-login__form-title">Log in</Typography>

            <Stack component="form" spacing={1.4} onSubmit={handleSubmit} className="prototype-login__form" noValidate>
              {location.state?.authMessage ? <Alert severity="success">{location.state.authMessage}</Alert> : null}
              {configError ? <Alert severity="warning">{configError}</Alert> : null}
              {error ? <Alert severity="error">{error}</Alert> : null}

              <TextField
                placeholder="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                fullWidth
                size="small"
              />
              <TextField
                placeholder="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                fullWidth
                size="small"
              />

              <Button type="submit" variant="contained" fullWidth className="prototype-login__submit" disabled={Boolean(configError) || launching || loading}>
                {launching || loading ? 'CONNECTING...' : 'LOG IN'}
              </Button>

              <Button
                type="button"
                variant="text"
                className="prototype-login__forgot"
                onClick={handleSignIn}
                disabled={Boolean(configError) || launching || loading}
              >
                FORGOT YOUR PASSWORD?
              </Button>
            </Stack>
          </Box>
        </Box>

        <Box className="prototype-login__accent" aria-hidden="true" />
      </Box>

      <Dialog open={Boolean(challengeState)} onClose={() => {}} fullWidth maxWidth="xs">
        <DialogTitle>Update your password</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2">
              Your account is using a temporary password. Set a new password to finish signing in.
            </Typography>
            <TextField
              label="New password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              fullWidth
              size="small"
              autoFocus
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant="contained" onClick={handleCompleteNewPassword} disabled={loading}>
            {loading ? 'UPDATING...' : 'CONTINUE'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
