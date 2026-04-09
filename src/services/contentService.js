const normalizeBaseUrl = (value) => {
  const trimmed = value?.trim() || '';
  return trimmed.replace(/\/+$/, '');
};

const sharedS3BaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_BASE_URL);
const s3PosterBaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_POSTER_BASE_URL) || sharedS3BaseUrl;
const s3VideoBaseUrl = normalizeBaseUrl(import.meta.env.VITE_S3_VIDEO_BASE_URL) || sharedS3BaseUrl;

const resolveThumbnailUrl = (s3Key, fallbackPath) => {
  if (!s3PosterBaseUrl || !s3Key) {
    return fallbackPath;
  }

  return `${s3PosterBaseUrl}/${String(s3Key).replace(/^\/+/, '')}`;
};

const resolveVideoUrl = (s3Key) => {
  if (!s3VideoBaseUrl || !s3Key) {
    return '';
  }

  return `${s3VideoBaseUrl}/${String(s3Key).replace(/^\/+/, '')}`;
};

const contentCatalog = [
  {
    id: 1,
    title: 'Dont Hate Your House',
    category: 'Retail',
    advertiserCategory: 'Retail',
    tier: 'Tier 1',
    adTypes: ['Organic Pause', 'CTA Pause'],
    thumbnailFallback: 'Dont-Hate-Your-House-Season-1.png',
    thumbnailS3Key: 'Dont-Hate-Your-House-Season-1.png',
    videoS3Key: 'Dont-Hate-Your-House-Season-1.mov',
  },

];

export const contentLibrary = contentCatalog.map(({ thumbnailFallback, thumbnailS3Key, videoS3Key, ...item }) => ({
  ...item,
  thumbnail: resolveThumbnailUrl(thumbnailS3Key, thumbnailFallback),
  video: resolveVideoUrl(videoS3Key),
}));

export const getCategoryOptions = () => ['All', ...Array.from(new Set(contentLibrary.map((item) => item.category)))];

export const getVisibleContent = (category) =>
  contentLibrary.filter((item) => (category === 'All' ? true : item.category === category));
