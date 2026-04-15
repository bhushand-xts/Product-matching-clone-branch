import { describe, it, expect, afterEach, vi } from 'vitest';
import { getCategoryOptions, getVisibleContent, contentLibrary } from '../services/contentService';
import * as tierJsonService from '../services/tierJsonService';
import { getTierJsonUrl, fetchTierJsonText, fetchTierJsonPayload, fetchTierJsonString } from '../services/tierJsonService';
import { postFormUrlEncoded } from '../services/apiClient';

// ─── contentService ───────────────────────────────────────────────────────────

describe('contentService', () => {
  it('contentLibrary has at least one item', () => {
    expect(contentLibrary.length).toBeGreaterThan(0);
  });

  it('each item has thumbnail and video fields', () => {
    contentLibrary.forEach((item) => {
      expect(item).toHaveProperty('thumbnail');
      expect(item).toHaveProperty('video');
      expect(typeof item.thumbnail).toBe('string');
      expect(typeof item.video).toBe('string');
    });
  });

  it('getCategoryOptions starts with All', () => {
    const options = getCategoryOptions();
    expect(options[0]).toBe('All');
    expect(options.length).toBeGreaterThan(1);
  });

  it('getVisibleContent returns all items for All', () => {
    expect(getVisibleContent('All')).toHaveLength(contentLibrary.length);
  });

  it('getVisibleContent filters by category', () => {
    const category = contentLibrary[0].category;
    const result = getVisibleContent(category);
    result.forEach((item) => expect(item.category).toBe(category));
  });

  it('getVisibleContent returns empty for unknown category', () => {
    expect(getVisibleContent('NonExistent')).toHaveLength(0);
  });
});

// ─── tierJsonService ──────────────────────────────────────────────────────────

describe('tierJsonService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('getTierJsonUrl returns empty string for unknown tier', () => {
    expect(getTierJsonUrl('Tier 99')).toBe('');
  });

  it('getTierJsonUrl returns a string for known tier', () => {
    expect(typeof getTierJsonUrl('Tier 1')).toBe('string');
  });

  it('fetchTierJsonText returns empty payload for unknown tier', async () => {
    const result = await fetchTierJsonText('Tier 99');
    expect(result.payload).toBeNull();
    expect(result.text).toBe('');
  });

  it('fetchTierJsonPayload returns null for unknown tier', async () => {
    expect(await fetchTierJsonPayload('Tier 99')).toBeNull();
  });

  it('fetchTierJsonString returns empty string for unknown tier', async () => {
    expect(await fetchTierJsonString('Tier 99')).toBe('');
  });

  it('fetchTierJsonText throws on failed fetch', async () => {
    vi.spyOn(tierJsonService, 'getTierJsonUrl').mockReturnValue('https://fake-url.com/tier1.json');
    global.fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) });
    await expect(tierJsonService.fetchTierJsonText('Tier 1')).rejects.toThrow('Unable to load JSON for Tier 1');
  });

  it('fetchTierJsonText returns payload on successful fetch', async () => {
    const mockData = { video_id: 'test' };
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => mockData });
    const url = getTierJsonUrl('Tier 1');
    if (url) {
      const result = await fetchTierJsonText('Tier 1');
      expect(result.payload).toEqual(mockData);
      expect(result.text).toContain('video_id');
    }
  });
});

// ─── apiClient ────────────────────────────────────────────────────────────────

describe('postFormUrlEncoded', () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns parsed JSON on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'abc' }),
    });
    const result = await postFormUrlEncoded('https://example.com/token', { grant_type: 'authorization_code' });
    expect(result.access_token).toBe('abc');
  });

  it('throws error_description on failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error_description: 'invalid_grant' }),
    });
    await expect(postFormUrlEncoded('https://example.com/token', {})).rejects.toThrow('invalid_grant');
  });

  it('throws generic message when no error_description', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({}),
    });
    await expect(postFormUrlEncoded('https://example.com/token', {})).rejects.toThrow('Request failed.');
  });
});
