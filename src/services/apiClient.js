export const postFormUrlEncoded = async (url, params) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorDescription = payload.error_description || payload.error || 'Request failed.';
    throw new Error(errorDescription);
  }

  return payload;
};
