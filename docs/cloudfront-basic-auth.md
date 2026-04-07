# CloudFront Basic Auth Demo Setup

## What the client is asking for

The client described two mutually exclusive login models:

1. CloudFront Function HTTP Basic Auth
2. Cognito Hosted UI with `userPoolId` and `userPoolClientId`

If they choose CloudFront Basic Auth, this app does **not** need:

- KERV database auth
- Cognito token auth
- backend login/register/reset-password APIs
- user provisioning inside the app

In that model, CloudFront blocks access first with a browser-native `401 Unauthorized` prompt. After the correct shared username and password are entered, the React app loads as a normal frontend-only demo.

## Recommended implementation for this repo

- Keep the app frontend-only
- Use [cloudfront/basic-auth-function.js](/var/www/html/xts-sales-deploy/cloudfront/basic-auth-function.js) as the CloudFront Function starting point
- Store the real shared credentials in LastPass
- Put the real username/password into the CloudFront Function during deployment
- Do not place the real credentials inside the React app

## Demo credentials

Use placeholders in source control, for example:

- Username: `demo-user`
- Password: `change-me-in-cloudfront`

Replace those values before publishing the CloudFront Function.

## S3 assets

The client's second point is separate from login. They want an IAM user with upload access to the relevant S3 bucket so videos, images, and JSON files can be managed for the demo. That can be implemented independently from the auth choice above.
