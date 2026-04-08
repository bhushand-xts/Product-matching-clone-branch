export const getWindowOrigin = () => {
  if (typeof window === 'undefined') {
    return 'http://localhost:5173';
  }

  return window.location.origin;
};

export const normalizeDomain = (value) => {
  if (!value) {
    return '';
  }

  const trimmed = value.trim().replace(/\/+$/, '');
  return trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
};
