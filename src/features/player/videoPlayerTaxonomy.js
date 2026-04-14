const fallbackTaxonomyScenes = [
  {
    title: 'Scene 1',
    taxonomyLabel: 'Emotion',
    taxonomyValue: 'Emotion (0.74)',
    considered: 'Curiosity, Uplifting, Unknown',
    reasoning:
      'A logo/title card paired with dreamy music conveys a serene, dreamy setup rather than an active narrative emotion.',
    textData: 'Mox',
    musicEmotion: 'Dreamy (0.90)',
  },
  {
    title: 'Scene 2',
    taxonomyLabel: 'Emotion',
    taxonomyValue: 'Focused (0.81)',
    considered: 'Determined, Calm, Unknown',
    reasoning: 'Long stable shots and low-motion framing suggest concentration and task-oriented behavior.',
    textData: 'Wall Paint',
    musicEmotion: 'Motivational (0.84)',
  },
  {
    title: 'Scene 3',
    taxonomyLabel: 'Emotion',
    taxonomyValue: 'Uplifting (0.77)',
    considered: 'Positive, Bright, Unknown',
    reasoning: 'The color lift and reveal-style composition signal a positive transition and elevated mood.',
    textData: 'Storage Bin',
    musicEmotion: 'Warm Pop (0.71)',
  },
];

const taxonomySourceConfig = [
  { key: 'iab_taxonomy', label: 'IAB Taxonomy' },
  { key: 'garm_category', label: 'GARM Category' },
  { key: 'sentiment_analysis', label: 'Sentiment Analysis' },
  { key: 'audio_transcript', label: 'Audio Transcript' },
];

const defaultTaxonomyOptions = taxonomySourceConfig.map((item) => item.label);

const getValueAtPath = (source, path) =>
  String(path)
    .split('.')
    .reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), source);

const getFirstDefinedValue = (source, paths, fallback = undefined) => {
  for (const path of paths) {
    const value = getValueAtPath(source, path);

    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return fallback;
};

const parseTimeToSeconds = (value) => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value !== 'string') {
    return undefined;
  }

  const cleanedValue = value.trim();

  if (!cleanedValue) {
    return undefined;
  }

  if (/^\d+(\.\d+)?$/.test(cleanedValue)) {
    return Number(cleanedValue);
  }

  const parts = cleanedValue.split(':').map((part) => Number(part));

  if (parts.some((part) => Number.isNaN(part))) {
    return undefined;
  }

  return parts.reduce((total, part) => (total * 60) + part, 0);
};

const toDisplayConfidence = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '';
  }

  return value <= 1 ? value.toFixed(2) : String(value);
};

export const getScenesFromPayload = (payload) => {
  const directScenes = getFirstDefinedValue(payload, ['Scenes', 'scenes'], []);

  if (Array.isArray(directScenes) && directScenes.length > 0) {
    return directScenes;
  }

  return [];
};

export const getSceneStartSeconds = (scene, fallbackSeconds = 0) => {
  const numericValue = getFirstDefinedValue(scene, [
    'startTime',
    'start_time',
    'start_seconds',
    'start',
    'midTime',
  ]);

  const parsedNumeric = parseTimeToSeconds(numericValue);

  if (parsedNumeric !== undefined) {
    return parsedNumeric;
  }

  const timecodeValue = getFirstDefinedValue(scene, [
    'startTimecode',
    'start_timecode',
    'video_metadata.startTimecode',
    'video_metadata.start_timecode',
  ]);

  return parseTimeToSeconds(timecodeValue) ?? fallbackSeconds;
};

const getSceneMetadata = (scene) =>
  getFirstDefinedValue(scene, ['video_metadata', 'videoMetadata', 'metadata'], {});

const getSceneIabEntries = (scene) => {
  const entries = getFirstDefinedValue(scene, ['iab_taxonomy', 'iabTaxonomy'], []);
  return Array.isArray(entries) ? entries : [];
};

const getSceneGarmEntries = (scene) => {
  const entries = getFirstDefinedValue(scene, ['garm_category', 'garmCategory'], []);
  return Array.isArray(entries) ? entries : [];
};

const getSceneTranscript = (scene) => {
  const transcript = getFirstDefinedValue(scene, ['audio_transcript', 'audioTranscript'], '');
  return typeof transcript === 'string' ? transcript.trim() : '';
};

export const getTaxonomyOptionsFromPayload = (payload) => {
  const scenes = getScenesFromPayload(payload);
  const metadata = getFirstDefinedValue(payload, ['video_metadata', 'videoMetadata'], {});
  const availableOptions = taxonomySourceConfig
    .filter(({ key }) => {
      if (key === 'sentiment_analysis') {
        const topLevelSentiment = getFirstDefinedValue(metadata, ['sentiment_analysis', 'sentimentAnalysis'], []);
        return Array.isArray(topLevelSentiment) && topLevelSentiment.length > 0;
      }

      if (key === 'audio_transcript') {
        return scenes.some((scene) => Boolean(getSceneTranscript(scene)));
      }

      if (key === 'iab_taxonomy') {
        return scenes.some((scene) => getSceneIabEntries(scene).length > 0);
      }

      if (key === 'garm_category') {
        return scenes.some((scene) => getSceneGarmEntries(scene).length > 0);
      }

      return false;
    })
    .map(({ label }) => label);

  return availableOptions.length > 0 ? availableOptions : defaultTaxonomyOptions;
};

export const normalizeTaxonomyScenes = (payload, selectedTaxonomy) => {
  const scenes = getScenesFromPayload(payload);

  if (scenes.length === 0) {
    return fallbackTaxonomyScenes.map((scene, index) => ({
      ...scene,
      startSeconds: index * 300,
      endSeconds: (index + 1) * 300,
    }));
  }

  const metadata = getFirstDefinedValue(payload, ['video_metadata', 'videoMetadata'], {});
  const normalizedScenes = scenes
    .map((scene, index) => {
      const startSeconds = getSceneStartSeconds(scene, index * 300);
      const sceneMetadata = getSceneMetadata(scene);
      const transcript = getSceneTranscript(scene);
      const iabEntries = getSceneIabEntries(scene);
      const garmEntries = getSceneGarmEntries(scene);
      const sentimentEntries = getFirstDefinedValue(metadata, ['sentiment_analysis', 'sentimentAnalysis'], []);

      if (selectedTaxonomy === 'IAB Taxonomy') {
        if (iabEntries.length === 0) {
          return null;
        }

        const [primaryEntry, ...secondaryEntries] = iabEntries;
        const confidence = getFirstDefinedValue(primaryEntry, ['confidence'], null);
        const displayScore = typeof confidence === 'number' ? ` (${toDisplayConfidence(confidence)})` : '';

        return {
          title: `Scene ${index + 1}`,
          taxonomyLabel: 'IAB Taxonomy',
          taxonomyValue: `${getFirstDefinedValue(primaryEntry, ['name'], 'N/A')}${displayScore}`,
          considered: secondaryEntries.map((entry) => getFirstDefinedValue(entry, ['name'], '')).filter(Boolean).join(', ') || '',
          reasoning: getFirstDefinedValue(sceneMetadata, ['reasoning', 'analysis_reasoning', 'summary'], ''),
          textData: transcript || '',
          musicEmotion: getFirstDefinedValue(sceneMetadata, ['music_emotion', 'musicEmotion', 'audio_emotion'], ''),
          startSeconds,
          endSeconds: getFirstDefinedValue(scene, ['endTime', 'midTime'], undefined),
        };
      }

      if (selectedTaxonomy === 'GARM Category') {
        if (garmEntries.length === 0) {
          return null;
        }

        const [primaryEntry, ...secondaryEntries] = garmEntries;
        const confidence = getFirstDefinedValue(primaryEntry, ['confidence'], null);
        const displayScore = typeof confidence === 'number' ? ` (${toDisplayConfidence(confidence)})` : '';

        return {
          title: `Scene ${index + 1}`,
          taxonomyLabel: 'GARM Category',
          taxonomyValue: `${getFirstDefinedValue(primaryEntry, ['name'], 'N/A')}${displayScore}`,
          considered: secondaryEntries.map((entry) => getFirstDefinedValue(entry, ['name'], '')).filter(Boolean).join(', ') || '',
          reasoning: getFirstDefinedValue(primaryEntry, ['risk_level', 'riskLevel'], ''),
          textData: transcript || '',
          musicEmotion: getFirstDefinedValue(sceneMetadata, ['music_emotion', 'musicEmotion', 'audio_emotion'], ''),
          startSeconds,
          endSeconds: getFirstDefinedValue(scene, ['endTime', 'midTime'], undefined),
        };
      }

      if (selectedTaxonomy === 'Sentiment Analysis') {
        if (!Array.isArray(sentimentEntries) || sentimentEntries.length === 0) {
          return null;
        }

        const [primaryEntry, ...secondaryEntries] = sentimentEntries;
        const confidence = getFirstDefinedValue(primaryEntry, ['confidence'], null);
        const displayScore = typeof confidence === 'number' ? ` (${toDisplayConfidence(confidence)})` : '';

        return {
          title: `Scene ${index + 1}`,
          taxonomyLabel: 'Sentiment Analysis',
          taxonomyValue: `${getFirstDefinedValue(primaryEntry, ['name'], 'N/A')}${displayScore}`,
          considered: secondaryEntries.map((entry) => getFirstDefinedValue(entry, ['name'], '')).filter(Boolean).join(', ') || '',
          reasoning: getFirstDefinedValue(sceneMetadata, ['reasoning', 'analysis_reasoning', 'summary'], ''),
          textData: transcript || '',
          musicEmotion: getFirstDefinedValue(sceneMetadata, ['music_emotion', 'musicEmotion', 'audio_emotion'], ''),
          startSeconds,
          endSeconds: getFirstDefinedValue(scene, ['endTime', 'midTime'], undefined),
        };
      }

      if (selectedTaxonomy === 'Audio Transcript') {
        if (!transcript) {
          return null;
        }

        return {
          title: `Scene ${index + 1}`,
          taxonomyLabel: 'Audio Transcript',
          taxonomyValue: transcript.slice(0, 80),
          considered: iabEntries.map((entry) => getFirstDefinedValue(entry, ['name'], '')).filter(Boolean).join(', ') || '',
          reasoning: getFirstDefinedValue(sceneMetadata, ['reasoning', 'analysis_reasoning', 'summary'], ''),
          textData: transcript,
          musicEmotion: getFirstDefinedValue(sceneMetadata, ['music_emotion', 'musicEmotion', 'audio_emotion'], ''),
          startSeconds,
          endSeconds: getFirstDefinedValue(scene, ['endTime', 'midTime'], undefined),
        };
      }

      return null;
    })
    .filter(Boolean);

  if (normalizedScenes.length === 0) {
    return fallbackTaxonomyScenes.map((scene, index) => ({
      ...scene,
      startSeconds: index * 300,
      endSeconds: (index + 1) * 300,
    }));
  }

  return normalizedScenes.map((scene, index, array) => ({
    ...scene,
    endSeconds: scene.endSeconds ?? array[index + 1]?.startSeconds ?? Number.MAX_SAFE_INTEGER,
  }));
};

