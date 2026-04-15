import React from 'react';
import { Box, Typography } from '@mui/material';
import ContentTile from './ContentTile';

export default function ContentGrid({ content, selectedContentId, onSelect }) {
  if (content.length === 0) {
    return (
      <Box className="dashboard-empty">
        <Typography variant="h6" gutterBottom>
          No matching content found
        </Typography>
        <Typography>There is no content for the current category.</Typography>
      </Box>
    );
  }

  return (
    <Box className="dashboard-library-inner">
      <Box className="dashboard-grid">
        {content.map((item) => (
          <ContentTile key={item.id} item={item} active={selectedContentId === item.id} onSelect={onSelect} />
        ))}
      </Box>
    </Box>
  );
}
