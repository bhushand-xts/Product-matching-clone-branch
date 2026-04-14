import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  readStoredSession,
  clearStoredSession,
  isSessionAuthenticated,
  persistSessionProfile,
  getCognitoConfig,
  getCognitoConfigError,
  signInWithCredentials,
  completeHostedLogin,
  refreshSession,
  completeNewPassword,
  ensureValidSession,
  signOutFromCognito,
  startHostedLogin,
} from '../services/authService';

const mockSession = {
  accessToken: 'access-token',
  idToken: 'id-token',
  refreshToken: 'refresh-token',
  tokenType: 'Bearer',
  expiresAt: Date.now() + 3600 * 1000,
  user: { name: 'Test User', email: 'test@example.com', username: 'testuser', organization: 'KERV', access: ['Admin'], emailVerified: true },
};

const stubEnvs = () => {
  vi.stubEnv('VITE_COGNITO_DOMAIN', 'https://auth.example.com');
  vi.stubEnv('VITE_COGNITO_USER_POOL_ID', 'us-east-1_ABC');
  vi.stubEnv('VITE_COGNITO_CLIENT_ID', 'client123');
  vi.stubEnv('VITE_COGNITO_REDIRECT_URI', 'https://app.example.com/auth/callback');
  vi.stubEnv('VITE_COGNITO_LOGOUT_URI', 'https://app.example.com/login');
  vi.stubEnv('VITE_COGNITO_SCOPE', 'openid email');
};

beforeEach(() => localStorage.clear());
afterEach(() => { localStorage.clear(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

// ─── readStoredSession / clearStoredSession ───────────────────────────────────

describe('readStoredSession', () => {
  it('returns null when nothing stored', () => {
    expect(readStoredSession()).toBeNull();
  });

  it('returns parsed session when stored', () => {
    localStorage.setItem('kerv_cognito_session', JSON.stringify(mockSession));
    expect(readStoredSession()).toMatchObject({ accessToken: 'access-token' });
  });

  it('clears and returns null on corrupt data', () => {
    localStorage.setItem('kerv_cognito_session', 'not-json');
    expect(readStoredSession()).toBeNull();
    expect(localStorage.getItem('kerv_cognito_session')).toBeNull();
  });

  it('clearStoredSession removes the key', () => {
    localStorage.setItem('kerv_cognito_session', JSON.stringify(mockSession));
    clearStoredSession();
    expect(localStorage.getItem('kerv_cognito_session')).toBeNull();
  });
});

// ─── isSessionAuthenticated ───────────────────────────────────────────────────

describe('isSessionAuthenticated', () => {
  it('returns false for null', () => expect(isSessionAuthenticated(null)).toBe(false));
  it('returns false for expired session', () => expect(isSessionAuthenticated({ ...mockSession, expiresAt: Date.now() - 1000 })).toBe(false));
  it('returns false when accessToken missing', () => expect(isSessionAuthenticated({ ...mockSession, accessToken: '' })).toBe(false));
  it('returns true for valid session', () => expect(isSessionAuthenticated(mockSession)).toBe(true));
});

// ─── persistSessionProfile ────────────────────────────────────────────────────

describe('persistSessionProfile', () => {
  it('returns null when no session stored', () => {
    expect(persistSessionProfile({ name: 'New' })).toBeNull();
  });

  it('merges updates into stored session', () => {
    localStorage.setItem('kerv_cognito_session', JSON.stringify(mockSession));
    const result = persistSessionProfile({ name: 'Updated' });
    expect(result.user.name).toBe('Updated');
    expect(result.user.email).toBe('test@example.com');
  });
});

// ─── getCognitoConfig / getCognitoConfigError ─────────────────────────────────

describe('getCognitoConfig', () => {
  it('returns config from env variables', () => {
    stubEnvs();
    const config = getCognitoConfig();
    expect(config.domain).toBe('https://auth.example.com');
    expect(config.clientId).toBe('client123');
    expect(config.scope).toContain('aws.cognito.signin.user.admin');
  });
});

describe('getCognitoConfigError', () => {
  it('returns error when vars missing', () => {
    vi.stubEnv('VITE_COGNITO_DOMAIN', '');
    vi.stubEnv('VITE_COGNITO_USER_POOL_ID', '');
    vi.stubEnv('VITE_COGNITO_CLIENT_ID', '');
    vi.stubEnv('VITE_COGNITO_REDIRECT_URI', '');
    vi.stubEnv('VITE_COGNITO_LOGOUT_URI', '');
    vi.stubEnv('VITE_COGNITO_SCOPE', '');
    expect(getCognitoConfigError()).toContain('Missing Cognito config');
  });

  it('returns empty string when all set', () => {
    stubEnvs();
    expect(getCognitoConfigError()).toBe('');
  });

  it('reports missing VITE_COGNITO_DOMAIN', () => {
    stubEnvs();
    vi.stubEnv('VITE_COGNITO_DOMAIN', '');
    expect(getCognitoConfigError()).toContain('VITE_COGNITO_DOMAIN');
  });

  it('reports missing VITE_COGNITO_CLIENT_ID', () => {
    stubEnvs();
    vi.stubEnv('VITE_COGNITO_CLIENT_ID', '');
    expect(getCognitoConfigError()).toContain('VITE_COGNITO_CLIENT_ID');
  });
});

// ─── signInWithCredentials ────────────────────────────────────────────────────

describe('signInWithCredentials', () => {
  beforeEach(stubEnvs);

  it('returns session on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ AuthenticationResult: { AccessToken: 'acc', IdToken: 'id', RefreshToken: 'ref', TokenType: 'Bearer', ExpiresIn: 3600 } }),
    });
    const result = await signInWithCredentials('user@example.com', 'pass');
    expect(result.session.accessToken).toBe('acc');
  });

  it('returns challenge when NEW_PASSWORD_REQUIRED', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ChallengeName: 'NEW_PASSWORD_REQUIRED', Session: 'sess' }),
    });
    const result = await signInWithCredentials('user@example.com', 'pass');
    expect(result.challengeName).toBe('NEW_PASSWORD_REQUIRED');
  });

  it('throws when AuthenticationResult missing', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    await expect(signInWithCredentials('u', 'p')).rejects.toThrow();
  });

  it('throws on Cognito error', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'NotAuthorizedException: Incorrect username or password.' }),
    });
    await expect(signInWithCredentials('u', 'wrong')).rejects.toThrow('Incorrect username or password.');
  });
});

// ─── completeHostedLogin ──────────────────────────────────────────────────────

describe('completeHostedLogin', () => {
  beforeEach(() => {
    stubEnvs();
    sessionStorage.setItem('kerv_cognito_oauth_state', 'mystate');
    sessionStorage.setItem('kerv_cognito_pkce_verifier', 'myverifier');
  });
  afterEach(() => sessionStorage.clear());

  it('throws when error param present', async () => {
    await expect(completeHostedLogin('?error=access_denied&error_description=User+cancelled'))
      .rejects.toThrow('User cancelled');
  });

  it('throws when code missing', async () => {
    await expect(completeHostedLogin('?state=mystate')).rejects.toThrow('Missing authorization code');
  });

  it('throws when state mismatch', async () => {
    await expect(completeHostedLogin('?code=abc&state=wrongstate')).rejects.toThrow('state validation failed');
  });

  it('throws when PKCE verifier missing', async () => {
    sessionStorage.removeItem('kerv_cognito_pkce_verifier');
    await expect(completeHostedLogin('?code=abc&state=mystate')).rejects.toThrow('PKCE verifier is missing');
  });

  it('returns session on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'acc', id_token: 'id', refresh_token: 'ref', token_type: 'Bearer', expires_in: 3600 }),
    });
    const session = await completeHostedLogin('?code=mycode&state=mystate');
    expect(session.accessToken).toBe('acc');
  });
});

// ─── refreshSession ───────────────────────────────────────────────────────────

describe('refreshSession', () => {
  beforeEach(stubEnvs);

  it('returns null when no refresh token', async () => {
    expect(await refreshSession({ accessToken: 'acc', expiresAt: 0 })).toBeNull();
  });

  it('returns new session on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'new-acc', id_token: 'id', token_type: 'Bearer', expires_in: 3600 }),
    });
    const result = await refreshSession({ refreshToken: 'ref' });
    expect(result.accessToken).toBe('new-acc');
  });
});

// ─── completeNewPassword ──────────────────────────────────────────────────────

describe('completeNewPassword', () => {
  beforeEach(stubEnvs);

  it('returns session on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ AuthenticationResult: { AccessToken: 'acc', IdToken: 'id', RefreshToken: 'ref', TokenType: 'Bearer', ExpiresIn: 3600 } }),
    });
    const session = await completeNewPassword({ username: 'u', newPassword: 'Pass1!', sessionToken: 'sess' });
    expect(session.accessToken).toBe('acc');
  });

  it('throws when AuthenticationResult missing', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    await expect(completeNewPassword({ username: 'u', newPassword: 'p', sessionToken: 's' })).rejects.toThrow();
  });

  it('throws when config missing', async () => {
    vi.stubEnv('VITE_COGNITO_DOMAIN', '');
    vi.stubEnv('VITE_COGNITO_USER_POOL_ID', '');
    vi.stubEnv('VITE_COGNITO_CLIENT_ID', '');
    vi.stubEnv('VITE_COGNITO_REDIRECT_URI', '');
    vi.stubEnv('VITE_COGNITO_LOGOUT_URI', '');
    vi.stubEnv('VITE_COGNITO_SCOPE', '');
    await expect(completeNewPassword({ username: 'u', newPassword: 'p', sessionToken: 's' })).rejects.toThrow('Missing Cognito config');
  });
});

// ─── ensureValidSession ───────────────────────────────────────────────────────

describe('ensureValidSession', () => {
  beforeEach(stubEnvs);

  it('returns null when no session stored', async () => {
    expect(await ensureValidSession()).toBeNull();
  });

  it('returns session when still valid', async () => {
    localStorage.setItem('kerv_cognito_session', JSON.stringify(mockSession));
    const result = await ensureValidSession();
    expect(result.accessToken).toBe('access-token');
  });

  it('refreshes when session expired', async () => {
    const expired = { ...mockSession, expiresAt: Date.now() - 1000 };
    localStorage.setItem('kerv_cognito_session', JSON.stringify(expired));
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'new-acc', id_token: 'id', token_type: 'Bearer', expires_in: 3600 }),
    });
    const result = await ensureValidSession();
    expect(result.accessToken).toBe('new-acc');
  });

  it('clears session and throws when refresh fails', async () => {
    const expired = { ...mockSession, expiresAt: Date.now() - 1000 };
    localStorage.setItem('kerv_cognito_session', JSON.stringify(expired));
    global.fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: 'invalid_grant' }) });
    await expect(ensureValidSession()).rejects.toThrow();
    expect(localStorage.getItem('kerv_cognito_session')).toBeNull();
  });
});

// ─── startHostedLogin ─────────────────────────────────────────────────────────

describe('startHostedLogin', () => {
  afterEach(() => sessionStorage.clear());

  it('throws when config missing', async () => {
    vi.stubEnv('VITE_COGNITO_DOMAIN', '');
    vi.stubEnv('VITE_COGNITO_USER_POOL_ID', '');
    vi.stubEnv('VITE_COGNITO_CLIENT_ID', '');
    vi.stubEnv('VITE_COGNITO_REDIRECT_URI', '');
    vi.stubEnv('VITE_COGNITO_LOGOUT_URI', '');
    vi.stubEnv('VITE_COGNITO_SCOPE', '');
    await expect(startHostedLogin()).rejects.toThrow('Missing Cognito config');
  });

  it('calls window.location.assign with authorize URL', async () => {
    stubEnvs();
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { origin: 'https://app.example.com', assign }, writable: true });
    await startHostedLogin();
    expect(assign).toHaveBeenCalled();
    expect(assign.mock.calls[0][0]).toContain('/oauth2/authorize');
  });
});

// ─── signOutFromCognito ───────────────────────────────────────────────────────

describe('signOutFromCognito', () => {
  it('clears session and redirects for hosted origin', () => {
    stubEnvs();
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { origin: 'https://d3adttjpvimvtw.cloudfront.net', assign }, writable: true });
    localStorage.setItem('kerv_cognito_session', JSON.stringify(mockSession));
    signOutFromCognito();
    expect(localStorage.getItem('kerv_cognito_session')).toBeNull();
    expect(assign).toHaveBeenCalled();
  });

  it('redirects to logoutUri for non-hosted origin', () => {
    stubEnvs();
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { origin: 'http://localhost:5173', assign }, writable: true });
    signOutFromCognito();
    expect(assign).toHaveBeenCalled();
  });

  it('redirects to login route when no domain/clientId', () => {
    vi.stubEnv('VITE_COGNITO_DOMAIN', '');
    vi.stubEnv('VITE_COGNITO_CLIENT_ID', '');
    vi.stubEnv('VITE_COGNITO_USER_POOL_ID', '');
    vi.stubEnv('VITE_COGNITO_REDIRECT_URI', '');
    vi.stubEnv('VITE_COGNITO_LOGOUT_URI', '');
    vi.stubEnv('VITE_COGNITO_SCOPE', '');
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { origin: 'https://d3adttjpvimvtw.cloudfront.net', assign }, writable: true });
    signOutFromCognito();
    expect(assign).toHaveBeenCalledWith('/login');
  });
});
