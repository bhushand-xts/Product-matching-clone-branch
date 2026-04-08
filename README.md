# KERV Sales Demo Frontend

This app now uses Amazon Cognito Hosted UI for authentication.

## Required environment variables

Copy [`.env.example`](/var/www/html/xts-sales-deploy/.env.example) into your local `.env` and fill in:

- `VITE_COGNITO_DOMAIN`
- `VITE_COGNITO_USER_POOL_ID`
- `VITE_COGNITO_CLIENT_ID`
- `VITE_COGNITO_REDIRECT_URI`
- `VITE_COGNITO_LOGOUT_URI`
- `VITE_COGNITO_SCOPE`

## Expected Cognito setup

- App client should allow Authorization Code Grant with PKCE
- Hosted UI domain must be enabled
- Callback URL must include `/auth/callback`
- Logout URL should point back to `/login`

## Local development

```bash
npm install
npm run dev
```

## Production flow

1. User opens the app
2. App redirects to Cognito Hosted UI
3. Cognito returns to `/auth/callback`
4. App exchanges the code for tokens and opens the dashboard
