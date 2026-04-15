const normalizeBaseUrl = (value) => {
  const trimmed = value?.trim() || '';
  return trimmed.replace(/\/+$/, '');
};

const sharedS3BaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_BASE_URL);
const s3JsonBaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_JSON_BASE_URL) || sharedS3BaseUrl;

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

export const fetchTierJsonText = async (tierSelection) => {
  const fileName = tierJsonFiles[tierSelection];

  if (!fileName) {
    return {
      payload: null,
      text: '',
    };
  }

  const jsonUrl = getTierJsonUrl(tierSelection);
  const response = await fetch(jsonUrl || fileName);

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
