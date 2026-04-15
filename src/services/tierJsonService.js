const normalizeBaseUrl = (value) => {
  const trimmed = value?.trim() || '';
  return trimmed.replace(/\/+$/, '');
};

const rawS3BaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_BASE_URL);
const s3JsonBaseUrl = import.meta.env.DEV
  ? rawS3BaseUrl.replace('https://d2ugymxrcuctpg.cloudfront.net', '/s3-proxy')
  : rawS3BaseUrl;

const tierJsonFiles = {
  'Tier 1': 'DHYH1_111H_RIDO111H_CLEAN-response-tier1.json',
  'Tier 2': 'DHYH1_111H_RIDO111H_CLEAN-response-tier2.json',
  'Tier 3': 'DHYH1_111H_RIDO111H_CLEAN-response-tier3.json',
};

export const getTierJsonUrl = (tierSelection) => {
  const fileName = tierJsonFiles[tierSelection];

  if (!s3JsonBaseUrl || !fileName) {
    return '';
  }

  return `${s3JsonBaseUrl}/${fileName}`;
};

const getTierJsonRequestUrl = (tierSelection) => {
  const jsonUrl = getTierJsonUrl(tierSelection);

  if (!jsonUrl || !import.meta.env.DEV) {
    return jsonUrl;
  }

  try {
    const { pathname, search } = new URL(jsonUrl);
    return `${devProxyPrefix}${pathname}${search}`;
  } catch {
    return jsonUrl;
  }
};

export const fetchTierJsonText = async (tierSelection) => {
  const fileName = tierJsonFiles[tierSelection];

  if (!fileName) {
    return {
      payload: null,
      text: '',
    };
  }

  const requestUrl = getTierJsonRequestUrl(tierSelection);
  const response = await fetch(requestUrl || fileName);

  if (!response.ok) {
    throw new Error(`Unable to load JSON for ${tierSelection}.`);
  }

  const jsonPayload = await response.json();
  return {
    payload: jsonPayload,
    text: JSON.stringify(jsonPayload, null, 2),
  };
};

export const fetchTierJsonPayload = async (tierSelection) => {
  const result = await fetchTierJsonText(tierSelection);
  return result.payload;
};

export const fetchTierJsonString = async (tierSelection) => {
  const result = await fetchTierJsonText(tierSelection);
  return result.text;
};
