import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import VideoPlayer from './VideoPlayer';
import { selectionReducer } from '../../store/selectionStore';
import { fetchTierJsonText } from '../../services/tierJsonService';

vi.mock('../../services/tierJsonService', () => ({
  fetchTierJsonText: vi.fn(),
}));

const mockedFetchTierJsonText = vi.mocked(fetchTierJsonText);

const payload = {
  video_metadata: {
    sentiment_analysis: [{ name: 'Positive', confidence: 0.94 }],
  },
  Scenes: [
    {
      startTime: 0,
      endTime: 12,
      audio_transcript: 'Scene one transcript.',
      iab_taxonomy: [{ name: 'Technology & Computing', confidence: 0.88 }],
      garm_category: [{ name: 'Low Risk', confidence: 0.7, risk_level: 'Low' }],
      video_metadata: {
        reasoning: 'Primary scene reasoning.',
        music_emotion: 'Energetic',
      },
    },
  ],
};

const payloadWithMissingFields = {
  video_metadata: {
    sentiment_analysis: [{ name: 'Positive', confidence: 0.94 }],
  },
  Scenes: [
    {
      startTime: 0,
      endTime: 12,
      // No audio_transcript
      iab_taxonomy: [{ name: 'Technology & Computing', confidence: 0.88 }],
      garm_category: [{ name: 'Low Risk', confidence: 0.7, risk_level: 'Low' }],
      video_metadata: {
        // No reasoning, music_emotion, or considered
      },
    },
  ],
};

const payloadWithTwoScenes = {
  video_metadata: {
    sentiment_analysis: [{ name: 'Positive', confidence: 0.94 }],
  },
  Scenes: [
    {
      startTime: 0,
      endTime: 12,
      audio_transcript: 'Scene one transcript.',
      iab_taxonomy: [{ name: 'Technology & Computing', confidence: 0.88 }],
      video_metadata: {
        reasoning: 'Primary scene reasoning.',
      },
    },
    {
      startTime: 12,
      endTime: 24,
      audio_transcript: 'Scene two transcript.',
      iab_taxonomy: [{ name: 'Science & Education', confidence: 0.91 }],
      video_metadata: {
        reasoning: 'Secondary scene reasoning.',
      },
    },
  ],
};

const renderVideoPlayer = (video = '') => {
  const store = configureStore({
    reducer: {
      selection: selectionReducer,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <VideoPlayer
          content={{
            id: 'content-1',
            title: 'Demo Content',
            thumbnail: '/poster.png',
            video,
          }}
          tierSelection="Tier 1"
          adPlaybackMode="CTA Pause"
        />
      </MemoryRouter>
    </Provider>,
  );
};

const renderVideoPlayerWithMissingFields = () => {
  const store = configureStore({
    reducer: {
      selection: selectionReducer,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <VideoPlayer
          content={{
            id: 'content-1',
            title: 'Demo Content',
            thumbnail: '/poster.png',
            video: '',
          }}
          tierSelection="Tier 1"
          adPlaybackMode="CTA Pause"
        />
      </MemoryRouter>
    </Provider>,
  );
};

describe('VideoPlayer taxonomy panel', () => {
  beforeEach(() => {
    mockedFetchTierJsonText.mockResolvedValue({
      payload,
      text: JSON.stringify(payload, null, 2),
    });
  });

  it('opens taxonomy panel and renders taxonomy data', async () => {
    const user = userEvent.setup();

    renderVideoPlayer('https://example.com/video.mp4');

    const taxonomyToggleButton = screen.getByRole('button', { name: 'Taxonomies' });
    await user.click(taxonomyToggleButton);

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: 'Taxonomies' })).toBeInTheDocument();
    });

    expect(screen.getByText('Technology & Computing (0.88)')).toBeInTheDocument();
    expect(screen.getByText('Primary scene reasoning.')).toBeInTheDocument();
    expect(screen.getByText('Scene one transcript.')).toBeInTheDocument();
  });

  it('pauses video when taxonomy panel expands and resumes when the panel closes', async () => {
    const user = userEvent.setup();
    const { container } = renderVideoPlayer('https://example.com/video.mp4');
    const videoElement = container.querySelector('video');

    expect(videoElement).toBeInTheDocument();
    videoElement.pause = vi.fn();
    videoElement.play = vi.fn();
    Object.defineProperty(videoElement, 'paused', {
      configurable: true,
      get: () => false,
    });

    const taxonomyToggleButton = container.querySelector('button[data-testid="Taxonomies"]');
    expect(taxonomyToggleButton).toBeInTheDocument();
    await user.click(taxonomyToggleButton);

    const expandButton = container.querySelector('button[aria-label="Expand Taxonomies"]');
    expect(expandButton).toBeInTheDocument();
    await user.click(expandButton);

    await waitFor(() => {
      expect(videoElement.pause).toHaveBeenCalled();
    });

    const closeButton = await screen.findByRole('button', { name: 'Close expanded Taxonomies' });
    await user.click(closeButton);

    await waitFor(() => {
      expect(videoElement.play).toHaveBeenCalled();
    });
  });

  it('auto-scrolls taxonomy scenes based on video time updates', async () => {
    const user = userEvent.setup();
    mockedFetchTierJsonText.mockResolvedValueOnce({
      payload: payloadWithTwoScenes,
      text: JSON.stringify(payloadWithTwoScenes, null, 2),
    });

    const { container } = renderVideoPlayer('https://example.com/video.mp4');

    const taxonomyToggleButton = container.querySelector('button[data-testid="Taxonomies"]');
    expect(taxonomyToggleButton).toBeInTheDocument();
    await user.click(taxonomyToggleButton);

    await screen.findAllByText('Technology & Computing (0.88)');

    const sceneElements = container.querySelectorAll('.vp-taxonomy-scene');
    expect(sceneElements.length).toBeGreaterThan(1);
    const secondSceneElement = sceneElements[1];
    secondSceneElement.scrollIntoView = vi.fn();

    const videoElement = container.querySelector('video');
    expect(videoElement).toBeInTheDocument();

    videoElement.currentTime = 15;
    fireEvent.timeUpdate(videoElement);

    await waitFor(() => {
      expect(secondSceneElement.scrollIntoView).toHaveBeenCalled();
    });
  });
});
