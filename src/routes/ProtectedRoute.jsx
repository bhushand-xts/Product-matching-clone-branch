import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { appRoutes } from '../constants/routes';
import LoadingPage from '../pages/LoadingPage';
import { useAuthStore } from '../store/authStore';
import { ensureValidSession } from '../services/authService';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authRequestStart, authRequestSuccess, authRequestFailure, clearSession } = useAuthStore();
  const [checked, setChecked] = useState(false);
  const [routeError, setRouteError] = useState('');

  useEffect(() => {
    let active = true;

    const validate = async () => {
      authRequestStart();

      try {
        const session = await ensureValidSession();

        if (!active) {
          return;
        }

        if (session) {
          authRequestSuccess(session);
        } else {
          clearSession();
        }
      } catch (error) {
        if (!active) {
          return;
        }

        const message = error.message || 'Your session has expired. Please sign in again.';
        setRouteError(message);
        authRequestFailure(message);
      } finally {
        if (active) {
          setChecked(true);
        }
      }
    };

    validate();

    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!checked) {
    return (
      <LoadingPage
        eyebrow="Session Check"
        title="Validating access."
        subtitle="Please wait while we confirm your Cognito session."
        message="Validating secure session..."
      />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={appRoutes.login} replace state={routeError ? { authMessage: routeError } : undefined} />;
  }

  return children;
}
