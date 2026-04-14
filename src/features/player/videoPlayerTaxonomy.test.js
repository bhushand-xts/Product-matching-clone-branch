import { describe, expect, it } from 'vitest';
import { getSceneStartSeconds, getTaxonomyOptionsFromPayload, normalizeTaxonomyScenes } from './videoPlayerTaxonomy';

const samplePayload = {
  video_metadata: {
    sentiment_analysis: [
      { name: 'Positive', confidence: 0.91 },
      { name: 'Curious', confidence: 0.54 },
    ],
  },
  Scenes: [
    {
      startTime: '00:00',
      endTime: 15,
      audio_transcript: 'Welcome to the product reveal.',
      iab_taxonomy: [
        { name: 'Technology & Computing', confidence: 0.83 },
        { name: 'Shopping', confidence: 0.65 },
      ],
      garm_category: [
        { name: 'Low Risk', confidence: 0.72, risk_level: 'Low' },
      ],
      video_metadata: {
        reasoning: 'Intro scene with product callout.',
        music_emotion: 'Upbeat',
      },
    },
    {
      startTimecode: '00:00:20',
      audio_transcript: 'The audience reacts positively.',
      iab_taxonomy: [
        { name: 'Entertainment', confidence: 0.67 },
      ],
      video_metadata: {
        summary: 'Reaction scene.',
      },
    },
  ],
};

describe('videoPlayerTaxonomy', () => {
  it('detects the taxonomy options available in payload data', () => {
    expect(getTaxonomyOptionsFromPayload(samplePayload)).toEqual([
      'IAB Taxonomy',
      'GARM Category',
      'Sentiment Analysis',
      'Audio Transcript',
    ]);
  });

  it('normalizes IAB taxonomy scenes from JSON', () => {
    expect(normalizeTaxonomyScenes(samplePayload, 'IAB Taxonomy')).toEqual([
      expect.objectContaining({
        title: 'Scene 1',
        taxonomyLabel: 'IAB Taxonomy',
        taxonomyValue: 'Technology & Computing (0.83)',
        considered: 'Shopping',
        textData: 'Welcome to the product reveal.',
        musicEmotion: 'Upbeat',
        startSeconds: 0,
        endSeconds: 15,
      }),
      expect.objectContaining({
        title: 'Scene 2',
        taxonomyValue: 'Entertainment (0.67)',
        startSeconds: 20,
      }),
    ]);
  });

  it('normalizes sentiment scenes using top-level metadata for each scene', () => {
    const scenes = normalizeTaxonomyScenes(samplePayload, 'Sentiment Analysis');

    expect(scenes).toHaveLength(2);
    expect(scenes[0]).toEqual(expect.objectContaining({
      taxonomyLabel: 'Sentiment Analysis',
      taxonomyValue: 'Positive (0.91)',
      considered: 'Curious',
    }));
    expect(scenes[1]).toEqual(expect.objectContaining({
      taxonomyValue: 'Positive (0.91)',
      textData: 'The audience reacts positively.',
    }));
  });

  it('returns transcript taxonomy values when audio transcript is selected', () => {
    const scenes = normalizeTaxonomyScenes(samplePayload, 'Audio Transcript');

    expect(scenes[0]).toEqual(expect.objectContaining({
      taxonomyLabel: 'Audio Transcript',
      taxonomyValue: 'Welcome to the product reveal.',
      considered: 'Technology & Computing, Shopping',
    }));
  });

  it('parses scene start time from multiple supported formats', () => {
    expect(getSceneStartSeconds({ startTime: '42' })).toBe(42);
    expect(getSceneStartSeconds({ startTimecode: '00:01:05' })).toBe(65);
    expect(getSceneStartSeconds({}, 300)).toBe(300);
  });
});

