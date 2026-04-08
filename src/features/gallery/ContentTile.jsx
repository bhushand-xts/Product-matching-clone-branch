import React from 'react';
import { Box, Typography } from '@mui/material';

export default function ContentTile({ item, active, onSelect }) {
  return (
    <Box
      className={active ? 'content-card content-card--active' : 'content-card'}
      onClick={() => onSelect(item.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(item.id);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <Box className="content-card__thumbnail">
        <img src={item.thumbnail} alt={item.title} loading="lazy" />
      </Box>
      <Typography className="content-card__title">{item.title}</Typography>
    </Box>
  );
}
