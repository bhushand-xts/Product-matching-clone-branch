import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import VideoPlayer from '../features/player/VideoPlayer';

export default function VideoPlayerPage() {
  return (
    <Box className="dashboard-shell">
      <Box className="dashboard-container">
        <Stack spacing={3}>
          <Typography variant="h4">Video Player</Typography>
          <VideoPlayer />
        </Stack>
      </Box>
    </Box>
  );
}
