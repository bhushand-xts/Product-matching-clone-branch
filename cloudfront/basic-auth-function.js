function handler(event) {
  var request = event.request;
  var headers = request.headers;

  var username = 'demo-user';
  var password = 'change-me-in-cloudfront';
  var expected = 'Basic ' + btoa(username + ':' + password);

  if (!headers.authorization || headers.authorization.value !== expected) {
    return {
      statusCode: 401,
      statusDescription: 'Unauthorized',
      headers: {
        'www-authenticate': { value: 'Basic realm="KERV Sales Demo"' },
        'cache-control': { value: 'no-store' },
        'content-type': { value: 'text/plain; charset=UTF-8' },
      },
      body: 'Authentication required.',
    };
  }

  return request;
}
