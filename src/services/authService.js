import { postFormUrlEncoded } from './apiClient';
import { appRoutes } from '../constants/routes';
import { getWindowOrigin, normalizeDomain } from './urlBuilder';

const AUTH_STORAGE_KEY = 'kerv_cognito_session';
const OAUTH_STATE_KEY = 'kerv_cognito_oauth_state';
const OAUTH_VERIFIER_KEY = 'kerv_cognito_pkce_verifier';
const CLOCK_SKEW_MS = 30 * 1000;

const withRequiredScope = (scopeValue = '') => {
  if (!scopeValue.trim()) {
    return '';
  }

  const scopes = scopeValue
    .split(/\s+/)
    .map((scope) => scope.trim())
    .filter(Boolean);

  if (!scopes.includes('aws.cognito.signin.user.admin')) {
    scopes.push('aws.cognito.signin.user.admin');
  }

  return scopes.join(' ');
};

const isHostedOrigin = (origin) => /^https:\/\/[^/]*cloudfront\.net$/i.test(origin);

const resolveRedirectUri = () => {
  const configured = import.meta.env.VITE_COGNITO_REDIRECT_URI?.trim() || '';
  const origin = getWindowOrigin();

  if (!origin || isHostedOrigin(origin)) {
    return configured || `${origin}${appRoutes.authCallback}`;
  }

  return `${origin}${appRoutes.authCallback}`;
};

const resolveLogoutUri = () => {
  const configured = import.meta.env.VITE_COGNITO_LOGOUT_URI?.trim() || '';
  const origin = getWindowOrigin();

  if (!origin || isHostedOrigin(origin)) {
    return configured || `${origin}${appRoutes.login}`;
  }

  return `${origin}${appRoutes.login}`;
};

export const getCognitoConfig = () => ({
  domain: normalizeDomain(import.meta.env.VITE_COGNITO_DOMAIN?.trim() || ''),
  userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID?.trim() || '',
  clientId: import.meta.env.VITE_COGNITO_CLIENT_ID?.trim() || '',
  redirectUri: resolveRedirectUri(),
  logoutUri: resolveLogoutUri(),
  scope: withRequiredScope(import.meta.env.VITE_COGNITO_SCOPE?.trim() || ''),
});

export const getCognitoConfigError = () => {
  const config = getCognitoConfig();
  const missing = [];

  if (!config.domain) {
    missing.push('VITE_COGNITO_DOMAIN');
  }

  if (!config.userPoolId) {
    missing.push('VITE_COGNITO_USER_POOL_ID');
  }

  if (!config.clientId) {
    missing.push('VITE_COGNITO_CLIENT_ID');
  }

  if (!config.redirectUri) {
    missing.push('VITE_COGNITO_REDIRECT_URI');
  }

  if (!config.logoutUri) {
    missing.push('VITE_COGNITO_LOGOUT_URI');
  }

  if (!config.scope) {
    missing.push('VITE_COGNITO_SCOPE');
  }

  return missing.length > 0 ? `Missing Cognito config: ${missing.join(', ')}` : '';
};

const getCognitoRegion = () => {
  const config = getCognitoConfig();
  const [region] = config.userPoolId?.split('_') || [];
  return region || '';
};

const encodeBase64Url = (input) =>
  btoa(input)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

const decodeBase64Url = (value) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const randomString = (length = 64) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
};

const sha256 = async (value) => {
  const data = new TextEncoder().encode(value);
  const hash = await window.crypto.subtle.digest('SHA-256', data);
  return String.fromCharCode(...new Uint8Array(hash));
};

const createCodeChallenge = async (verifier) => encodeBase64Url(await sha256(verifier));

const decodeJwtPayload = (token) => {
  if (!token) {
    return {};
  }

  const parts = token.split('.');
  if (parts.length < 2) {
    return {};
  }

  try {
    return JSON.parse(decodeBase64Url(parts[1]));
  } catch {
    return {};
  }
};

const buildUser = (claims = {}) => {
  const groups = Array.isArray(claims['cognito:groups']) ? claims['cognito:groups'] : [];
  const preferredName =
    claims.name ||
    [claims.given_name, claims.family_name].filter(Boolean).join(' ').trim() ||
    claims.email ||
    claims['cognito:username'] ||
    'KERV User';

  return {
    name: preferredName,
    email: claims.email || claims['cognito:username'] || '',
    username: claims['cognito:username'] || '',
    organization: claims['custom:organization'] || 'KERV Sales Demo',
    access: groups.length > 0 ? groups : ['Authorized User'],
    emailVerified: claims.email_verified !== false,
  };
};

const storeSession = (session) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
};

export const persistSessionProfile = (updates = {}) => {
  const session = readStoredSession();

  if (!session) {
    return null;
  }

  const nextSession = {
    ...session,
    user: {
      ...session.user,
      ...updates,
    },
  };

  storeSession(nextSession);
  return nextSession;
};

export const clearStoredSession = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const readStoredSession = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    clearStoredSession();
    return null;
  }
};

export const isSessionAuthenticated = (session) =>
  Boolean(session?.accessToken && session?.expiresAt && session.expiresAt > Date.now() + CLOCK_SKEW_MS);

const buildSession = (tokenResponse, currentRefreshToken = '') => {
  const normalized = {
    access_token: tokenResponse.access_token || tokenResponse.AccessToken || '',
    id_token: tokenResponse.id_token || tokenResponse.IdToken || '',
    refresh_token: tokenResponse.refresh_token || tokenResponse.RefreshToken || currentRefreshToken,
    token_type: tokenResponse.token_type || tokenResponse.TokenType || 'Bearer',
    expires_in: tokenResponse.expires_in || tokenResponse.ExpiresIn || 3600,
  };
  const idTokenClaims = decodeJwtPayload(normalized.id_token);
  const accessTokenClaims = decodeJwtPayload(normalized.access_token);
  const expiresInMs = Number(normalized.expires_in || 3600) * 1000;

  return {
    accessToken: normalized.access_token,
    idToken: normalized.id_token,
    refreshToken: normalized.refresh_token,
    tokenType: normalized.token_type,
    expiresAt: Date.now() + expiresInMs,
    user: buildUser(Object.keys(idTokenClaims).length > 0 ? idTokenClaims : accessTokenClaims),
  };
};

const postCognitoJson = async (target, body) => {
  const region = getCognitoRegion();
  const response = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': target,
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload.message || payload.Message || payload.__type || 'Authentication request failed.';
    throw new Error(message.split(':').pop().trim());
  }

  return payload;
};

const postCognitoUserJson = async (target, accessToken, body = {}) => {
  if (!accessToken) {
    throw new Error('Your session is missing an access token. Please sign in again.');
  }

  const response = await postCognitoJson(target, {
    AccessToken: accessToken,
    ...body,
  });

  return response;
};

const exchangeToken = async (params) => {
  const config = getCognitoConfig();
  return postFormUrlEncoded(`${config.domain}/oauth2/token`, params);
};

export const startHostedLogin = async () => {
  const configError = getCognitoConfigError();
  if (configError) {
    throw new Error(configError);
  }

  const config = getCognitoConfig();
  const state = randomString(48);
  const verifier = randomString(96);
  const challenge = await createCodeChallenge(verifier);

  sessionStorage.setItem(OAUTH_STATE_KEY, state);
  sessionStorage.setItem(OAUTH_VERIFIER_KEY, verifier);

  const url = new URL(`${config.domain}/oauth2/authorize`);
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', config.scope);
  url.searchParams.set('redirect_uri', config.redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('code_challenge', challenge);

  window.location.assign(url.toString());
};

export const signInWithCredentials = async (username, password) => {
  const configError = getCognitoConfigError();
  if (configError) {
    throw new Error(configError);
  }

  const config = getCognitoConfig();
  const response = await postCognitoJson('AWSCognitoIdentityProviderService.InitiateAuth', {
    AuthFlow: 'USER_PASSWORD_AUTH',
    ClientId: config.clientId,
    AuthParameters: {
      USERNAME: username,
      PASSWORD: password,
    },
  });

  if (response.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
    return {
      challengeName: response.ChallengeName,
      challengeSession: response.Session,
      username,
    };
  }

  if (!response.AuthenticationResult) {
    throw new Error('Authentication did not return a usable session.');
  }

  const session = buildSession(response.AuthenticationResult);
  storeSession(session);
  return { session };
};

export const completeNewPassword = async ({ username, newPassword, sessionToken }) => {
  const configError = getCognitoConfigError();
  if (configError) {
    throw new Error(configError);
  }

  const config = getCognitoConfig();
  const response = await postCognitoJson('AWSCognitoIdentityProviderService.RespondToAuthChallenge', {
    ClientId: config.clientId,
    ChallengeName: 'NEW_PASSWORD_REQUIRED',
    Session: sessionToken,
    ChallengeResponses: {
      USERNAME: username,
      NEW_PASSWORD: newPassword,
    },
  });

  if (!response.AuthenticationResult) {
    throw new Error('Password update succeeded, but the session could not be created.');
  }

  const session = buildSession(response.AuthenticationResult);
  storeSession(session);
  return session;
};

export const completeHostedLogin = async (search) => {
  const params = new URLSearchParams(search);
  const error = params.get('error');
  const errorDescription = params.get('error_description');

  if (error) {
    throw new Error(errorDescription || error);
  }

  const code = params.get('code');
  const returnedState = params.get('state');
  const expectedState = sessionStorage.getItem(OAUTH_STATE_KEY);
  const verifier = sessionStorage.getItem(OAUTH_VERIFIER_KEY);

  if (!code) {
    throw new Error('Missing authorization code from Cognito.');
  }

  if (!returnedState || !expectedState || returnedState !== expectedState) {
    throw new Error('Cognito state validation failed. Please try signing in again.');
  }

  if (!verifier) {
    throw new Error('PKCE verifier is missing. Please try signing in again.');
  }

  const config = getCognitoConfig();
  const tokenResponse = await exchangeToken({
    grant_type: 'authorization_code',
    client_id: config.clientId,
    code,
    code_verifier: verifier,
    redirect_uri: config.redirectUri,
  });

  const session = buildSession(tokenResponse);
  storeSession(session);
  sessionStorage.removeItem(OAUTH_STATE_KEY);
  sessionStorage.removeItem(OAUTH_VERIFIER_KEY);
  return session;
};

export const refreshSession = async (session = readStoredSession()) => {
  if (!session?.refreshToken) {
    clearStoredSession();
    return null;
  }

  const config = getCognitoConfig();
  const tokenResponse = await exchangeToken({
    grant_type: 'refresh_token',
    client_id: config.clientId,
    refresh_token: session.refreshToken,
  });

  const nextSession = buildSession(tokenResponse, session.refreshToken);
  storeSession(nextSession);
  return nextSession;
};

export const ensureValidSession = async () => {
  const session = readStoredSession();

  if (!session) {
    return null;
  }

  if (isSessionAuthenticated(session)) {
    return session;
  }

  try {
    return await refreshSession(session);
  } catch (error) {
    clearStoredSession();
    throw error;
  }
};

export const signOutFromCognito = () => {
  const config = getCognitoConfig();
  const origin = getWindowOrigin();
  clearStoredSession();

  if (!config.domain || !config.clientId) {
    window.location.assign(appRoutes.login);
    return;
  }

  // For local/LAN demos, return straight to the app login page after clearing
  // the local session instead of depending on the hosted logout round-trip.
  if (origin && !isHostedOrigin(origin)) {
    window.location.assign(config.logoutUri || `${origin}${appRoutes.login}`);
    return;
  }

  const url = new URL(`${config.domain}/logout`);
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('logout_uri', config.logoutUri);
  window.location.assign(url.toString());
};

export const updateCurrentUserProfile = async (session, updates = {}) => {
  const attributes = [];

  if (typeof updates.name === 'string') {
    attributes.push({ Name: 'name', Value: updates.name.trim() });
  }

  if (typeof updates.email === 'string') {
    attributes.push({ Name: 'email', Value: updates.email.trim() });
  }

  if (attributes.length === 0) {
    throw new Error('There are no profile changes to save.');
  }

  const response = await postCognitoUserJson('AWSCognitoIdentityProviderService.UpdateUserAttributes', session?.accessToken, {
    UserAttributes: attributes,
  });

  const updatedSession = persistSessionProfile({
    ...(typeof updates.name === 'string' ? { name: updates.name.trim() } : {}),
    ...(typeof updates.email === 'string' ? { email: updates.email.trim(), emailVerified: false } : {}),
  });

  return {
    session: updatedSession,
    codeDeliveryDetails: response.CodeDeliveryDetailsList || [],
  };
};

export const verifyCurrentUserAttribute = async (session, attributeName, code) => {
  await postCognitoUserJson('AWSCognitoIdentityProviderService.VerifyUserAttribute', session?.accessToken, {
    AttributeName: attributeName,
    Code: code,
  });

  if (attributeName === 'email') {
    return persistSessionProfile({ emailVerified: true });
  }

  return readStoredSession();
};
