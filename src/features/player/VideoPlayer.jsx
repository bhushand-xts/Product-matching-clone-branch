import React from 'react';
import { Box, Typography } from '@mui/material';

export default function VideoPlayer() {
  return (
    <Box
      sx={{
        minHeight: 320,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 3,
        background: 'rgba(255,255,255,0.72)',
        border: '1px solid rgba(23,32,61,0.08)',
      }}
    >
      <Typography variant="body1" color="text.secondary">
        Video player integration can be mounted here when the playback source is available.
      </Typography>
    </Box>
  );
}
