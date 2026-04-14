import React from 'react';
import { Box } from '@mui/material';
import DashboardHeader from '../components/DashboardHeader';
import VideoPlayer from '../features/player/VideoPlayer';
import { contentLibrary } from '../services/contentService';
import { useSelectionStore } from '../store/selectionStore';

export default function VideoPlayerPage() {
  const { contentId, tierSelection, adPlaybackMode } = useSelectionStore();
  const selectedContent = contentLibrary.find((item) => item.id === contentId) ?? contentLibrary[0];

  return (
    <Box className="dashboard-shell">
      <Box className="dashboard-container">
        <DashboardHeader />
        <VideoPlayer content={selectedContent} tierSelection={tierSelection} adPlaybackMode={adPlaybackMode} />
      </Box>
    </Box>
  );
}
