import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { appRoutes } from '../constants/routes';
import LoadingPage from '../pages/LoadingPage';
import { authRequestFailure, authRequestStart, authRequestSuccess, clearSession } from '../store/authStore';
import { ensureValidSession } from '../services/authService';

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [checked, setChecked] = useState(false);
  const [routeError, setRouteError] = useState('');

  useEffect(() => {
    let active = true;

    const validate = async () => {
      dispatch(authRequestStart());

      try {
        const session = await ensureValidSession();

        if (!active) {
          return;
        }

        if (session) {
          dispatch(authRequestSuccess(session));
        } else {
          dispatch(clearSession());
        }
      } catch (error) {
        if (!active) {
          return;
        }

        const message = error.message || 'Your session has expired. Please sign in again.';
        setRouteError(message);
        dispatch(authRequestFailure(message));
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
  }, [dispatch]);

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
