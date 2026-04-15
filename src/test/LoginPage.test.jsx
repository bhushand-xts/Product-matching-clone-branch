import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import LoginPage from '../pages/LoginPage';

// ── Router ────────────────────────────────────────────────────────────────────
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ state: null }),
}));

// ── Auth service ──────────────────────────────────────────────────────────────
vi.mock('../services/authService', () => ({
  getCognitoConfigError: vi.fn(() => ''),
  ensureValidSession: vi.fn(async () => null),
  signInWithCredentials: vi.fn(),
  completeNewPassword: vi.fn(),
  startHostedLogin: vi.fn(),
}));

import {
  getCognitoConfigError,
  ensureValidSession,
  signInWithCredentials,
  completeNewPassword,
} from '../services/authService';

// ── Auth store ────────────────────────────────────────────────────────────────
const storeState = {
  error: null,
  isAuthenticated: false,
  loading: false,
  authRequestStart: vi.fn(),
  authRequestComplete: vi.fn(),
  authRequestSuccess: vi.fn(),
  authRequestFailure: vi.fn(),
  clearError: vi.fn(),
};

vi.mock('../store/authStore', () => ({
  useAuthStore: (selector) => (selector ? selector(storeState) : storeState),
}));

// ── Helpers ───────────────────────────────────────────────────────────────────
const fillAndSubmit = (email = 'user@example.com', password = 'Pass1!') => {
  fireEvent.change(screen.getByPlaceholderText('Email'), { target: { name: 'email', value: email } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { name: 'password', value: password } });
  fireEvent.click(screen.getByRole('button', { name: /log in/i }));
};

beforeEach(() => {
  vi.clearAllMocks();
  storeState.error = null;
  storeState.isAuthenticated = false;
  storeState.loading = false;
  getCognitoConfigError.mockReturnValue('');
  ensureValidSession.mockResolvedValue(null);
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('LoginPage', () => {
  it('renders email, password fields and submit button', () => {
    render(<LoginPage />);
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('shows config warning when Cognito env vars are missing', () => {
    getCognitoConfigError.mockReturnValue('Missing Cognito config: VITE_COGNITO_DOMAIN');
    render(<LoginPage />);
    expect(screen.getByText(/Missing Cognito config/i)).toBeInTheDocument();
  });

  it('shows validation error when submitting with empty fields', async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    await waitFor(() =>
      expect(storeState.authRequestFailure).toHaveBeenCalledWith('Enter your email and password to continue.')
    );
  });

  it('calls signInWithCredentials and authRequestSuccess on valid login', async () => {
    const session = { accessToken: 'tok', user: { name: 'Alice' } };
    signInWithCredentials.mockResolvedValue({ session });
    render(<LoginPage />);
    fillAndSubmit();
    await waitFor(() => expect(storeState.authRequestSuccess).toHaveBeenCalledWith(session));
  });

  it('redirects to gallery when isAuthenticated becomes true', async () => {
    storeState.isAuthenticated = true;
    render(<LoginPage />);
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true }));
  });

  it('shows NEW_PASSWORD_REQUIRED dialog when challenge returned', async () => {
    signInWithCredentials.mockResolvedValue({
      challengeName: 'NEW_PASSWORD_REQUIRED',
      challengeSession: 'sess',
      username: 'user@example.com',
    });
    render(<LoginPage />);
    fillAndSubmit();
    await waitFor(() => expect(screen.getByText(/Update your password/i)).toBeInTheDocument());
  });

  it('calls completeNewPassword and authRequestSuccess after setting new password', async () => {
    const session = { accessToken: 'new-tok', user: { name: 'Alice' } };
    signInWithCredentials.mockResolvedValue({
      challengeName: 'NEW_PASSWORD_REQUIRED',
      challengeSession: 'sess',
      username: 'user@example.com',
    });
    completeNewPassword.mockResolvedValue(session);

    render(<LoginPage />);
    fillAndSubmit();
    await waitFor(() => screen.getByText(/Update your password/i));

    fireEvent.change(screen.getByLabelText(/New password/i), { target: { value: 'NewPass1!' } });
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    await waitFor(() => expect(storeState.authRequestSuccess).toHaveBeenCalledWith(session));
  });

  it('shows error alert when signInWithCredentials rejects', async () => {
    signInWithCredentials.mockRejectedValue(new Error('Incorrect username or password.'));
    render(<LoginPage />);
    fillAndSubmit();
    await waitFor(() =>
      expect(storeState.authRequestFailure).toHaveBeenCalledWith('Incorrect username or password.')
    );
  });

  it('auto-hydrates session on mount and redirects if valid', async () => {
    const session = { accessToken: 'tok', user: { name: 'Alice' } };
    ensureValidSession.mockResolvedValue(session);
    render(<LoginPage />);
    await waitFor(() => expect(storeState.authRequestSuccess).toHaveBeenCalledWith(session));
  });
});
