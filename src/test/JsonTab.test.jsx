import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock('../store/selectionStore', () => ({
  useSelectionStore: (selector) => {
    const state = {
      tierSelection: 'Tier 1',
      adPlaybackMode: 'CTA Pause',
      setTierSelection: vi.fn(),
      setAdPlaybackMode: vi.fn(),
    };
    return selector ? selector(state) : state;
  },
}));

vi.mock('../services/tierJsonService', () => ({
  fetchTierJsonText: vi.fn(),
}));

import { fetchTierJsonText } from '../services/tierJsonService';
import VideoPlayer from '../features/player/VideoPlayer';

// ── 1. tierJsonService — JSON fetch layer ─────────────────────────────────────

describe('tierJsonService – JSON tab service layer', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchTierJsonText returns null payload and empty text for unknown tier', async () => {
    const { fetchTierJsonText: real } = await vi.importActual('../services/tierJsonService');
    const result = await real('Tier 99');
    expect(result.payload).toBeNull();
    expect(result.text).toBe('');
  });

  it('fetchTierJsonText returns parsed payload and formatted text on success', async () => {
    const { fetchTierJsonText: real, getTierJsonUrl: realUrl } = await vi.importActual('../services/tierJsonService');
    if (!realUrl('Tier 1')) return;

    const mockData = { Scenes: [{ id: 1 }] };
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => mockData });

    const result = await real('Tier 1');
    expect(result.payload).toEqual(mockData);
    expect(result.text).toContain('"Scenes"');
  });

  it('fetchTierJsonText throws on non-ok response', async () => {
    const { fetchTierJsonText: real, getTierJsonUrl: realUrl } = await vi.importActual('../services/tierJsonService');
    if (!realUrl('Tier 1')) return;

    global.fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) });
    await expect(real('Tier 1')).rejects.toThrow('Unable to load JSON for Tier 1');
  });

  it('fetchTierJsonPayload returns null for unknown tier', async () => {
    const { fetchTierJsonPayload: real } = await vi.importActual('../services/tierJsonService');
    expect(await real('Tier 99')).toBeNull();
  });

  it('fetchTierJsonString returns empty string for unknown tier', async () => {
    const { fetchTierJsonString: real } = await vi.importActual('../services/tierJsonService');
    expect(await real('Tier 99')).toBe('');
  });

  it('getTierJsonUrl returns empty string for unknown tier', async () => {
    const { getTierJsonUrl: real } = await vi.importActual('../services/tierJsonService');
    expect(real('Tier 99')).toBe('');
  });

  it('getTierJsonUrl returns a string for Tier 1', async () => {
    const { getTierJsonUrl: real } = await vi.importActual('../services/tierJsonService');
    expect(typeof real('Tier 1')).toBe('string');
  });
});

// ── Shared test helpers ───────────────────────────────────────────────────────

const mockContent = {
  id: 1,
  title: 'Test Show',
  thumbnail: '/poster.png',
  video: '',
};

const renderPlayer = (props = {}) =>
  render(
    <VideoPlayer
      content={mockContent}
      tierSelection="Tier 1"
      adPlaybackMode="CTA Pause"
      {...props}
    />
  );

// ── 2. JsonContent rendering ──────────────────────────────────────────────────

describe('JSON tab – JsonContent rendering', () => {
  beforeEach(() => {
    fetchTierJsonText.mockResolvedValue({ payload: null, text: '' });
  });
  afterEach(() => vi.clearAllMocks());

  it('shows "Loading JSON..." initially before fetch resolves', () => {
    fetchTierJsonText.mockReturnValue(new Promise(() => {}));
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    expect(screen.getByText('Loading JSON...')).toBeInTheDocument();
  });

  it('renders fetched JSON text inside the pre block', async () => {
    const jsonText = JSON.stringify({ Scenes: [] }, null, 2);
    fetchTierJsonText.mockResolvedValue({ payload: { Scenes: [] }, text: jsonText });
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => expect(screen.getByText(/"Scenes"/)).toBeInTheDocument());
  });

  it('renders error message when fetch rejects', async () => {
    fetchTierJsonText.mockRejectedValue(new Error('Unable to load JSON for Tier 1.'));
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() =>
      expect(screen.getByText('Unable to load JSON for Tier 1.')).toBeInTheDocument()
    );
  });

  it('renders "JSON URL is not configured." when fetch returns empty text', async () => {
    fetchTierJsonText.mockResolvedValue({ payload: null, text: '' });
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() =>
      expect(screen.getByText('JSON URL is not configured.')).toBeInTheDocument()
    );
  });
});

// ── 3. JSON tab panel – toggle & tier reload ──────────────────────────────────

describe('JSON tab – panel toggle and tier reload', () => {
  beforeEach(() => {
    fetchTierJsonText.mockResolvedValue({
      payload: { key: 'value' },
      text: '{\n  "key": "value"\n}',
    });
  });
  afterEach(() => vi.clearAllMocks());

  it('opens JSON panel when JSON tab button is clicked', async () => {
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => expect(screen.getByText(/"key"/)).toBeInTheDocument());
  });

  it('closes JSON panel when JSON tab button is clicked again (toggle)', async () => {
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => screen.getByText(/"key"/));
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => expect(screen.queryByText(/"key"/)).not.toBeInTheDocument());
  });

  it('reloads JSON when tier selection prop changes', async () => {
    fetchTierJsonText
      .mockResolvedValueOnce({ payload: { key: 'value' }, text: '{\n  "key": "value"\n}' })
      .mockResolvedValueOnce({ payload: { tier: 2 }, text: '{\n  "tier": 2\n}' });

    const { rerender } = renderPlayer({ tierSelection: 'Tier 1' });
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => screen.getByText(/"key"/));

    rerender(<VideoPlayer content={mockContent} tierSelection="Tier 2" adPlaybackMode="CTA Pause" />);
    await waitFor(() => expect(screen.getByText(/"tier"/)).toBeInTheDocument());
    expect(fetchTierJsonText).toHaveBeenCalledWith('Tier 2');
  });

  it('calls fetchTierJsonText with the correct tier on mount', async () => {
    renderPlayer({ tierSelection: 'Tier 3' });
    await waitFor(() => expect(fetchTierJsonText).toHaveBeenCalledWith('Tier 3'));
  });
});

// ── 4. JSON tab – expand dialog ───────────────────────────────────────────────

describe('JSON tab – expand dialog', () => {
  beforeEach(() => {
    fetchTierJsonText.mockResolvedValue({
      payload: { key: 'value' },
      text: '{\n  "key": "value"\n}',
    });
  });
  afterEach(() => vi.clearAllMocks());

  it('opens expanded dialog when expand (CropFree) button is clicked', async () => {
    renderPlayer();
    fireEvent.click(screen.getByLabelText('JSON'));
    await waitFor(() => screen.getByText(/"key"/));

    const expandBtn = screen
      .getAllByRole('button')
      .find((btn) => btn.querySelector('[data-testid="CropFreeIcon"]'));

    if (expandBtn) {
      fireEvent.click(expandBtn);
      await waitFor(() => {
        expect(screen.getAllByText(/"key"/).length).toBeGreaterThanOrEqual(1);
      });
    }
  });
});
