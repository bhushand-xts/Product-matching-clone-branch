import React from 'react';
import { Box, Button, Dialog, MenuItem, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { playModes } from '../../constants/playModes';
import { tiers } from '../../constants/tiers';

export default function TierModeModal({
  open,
  tierSelection,
  adPlaybackMode,
  onClose,
  onStart,
  onTierSelectionChange,
  onAdPlaybackModeChange,
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={false} classes={{ paper: 'dashboard-demo-start-dialog' }}>
      <Box className="dashboard-demo-start-dialog__close-row">
        <Button onClick={onClose} className="dashboard-demo-start-dialog__close" aria-label="Close start demo dialog">
          <CloseIcon fontSize="small" />
        </Button>
      </Box>

      <Box className="dashboard-demo-start-dialog__content">
        <Typography className="dashboard-demo-start-dialog__title">
          Please select the Tier-level and
          <br />
          Ad Playback mode to start your Demo:
        </Typography>

        <Box className="dashboard-demo-start-dialog__fields">
          <TextField
            select
            fullWidth
            label="Tier Selection"
            value={tierSelection}
            onChange={(event) => onTierSelectionChange(event.target.value)}
            className="dashboard-demo-start-dialog__select dashboard-demo-start-dialog__select--primary"
            size="small"
          >
            {tiers.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            label="Ad Playback Mode"
            value={adPlaybackMode}
            onChange={(event) => onAdPlaybackModeChange(event.target.value)}
            className="dashboard-demo-start-dialog__select"
            size="small"
          >
            {playModes.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      <Box className="dashboard-demo-start-dialog__actions">
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onStart}>
          Start
        </Button>
      </Box>
    </Dialog>
  );
}
