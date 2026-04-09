import React, { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useSelector } from 'react-redux';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonIcon from '@mui/icons-material/Person';
import kervLogo from '../assets/kerv-logo.svg';
import VideoPlayer from '../features/player/VideoPlayer';
import { contentLibrary } from '../services/contentService';
import { signOutFromCognito } from '../services/authService';

export default function VideoPlayerPage() {
  const { user } = useSelector((state) => state.auth);
  const { contentId, tierSelection, adPlaybackMode } = useSelector((state) => state.selection);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const selectedContent = contentLibrary.find((item) => item.id === contentId) ?? contentLibrary[0];
  const displayName = user?.name || 'KERV User';
  const displayEmail = user?.email || 'Pending email claim';
  const displayOrganization = user?.organization || 'KERV Sales Demo';
  const accessBadges = Array.isArray(user?.access) && user.access.length > 0 ? user.access : ['Authorized User'];

  const handleLogout = () => {
    setMenuAnchor(null);
    signOutFromCognito();
  };

  return (
    <Box className="dashboard-shell">
      <Box className="dashboard-container">
        <Box className="dashboard-topbar">
          <Box className="dashboard-brand">
            <Box component="img" src={kervLogo} alt="Kerv logo" className="dashboard-brand__icon" />
            <Typography className="dashboard-brand__tool">Sales Demo Tool</Typography>
          </Box>

          <Box className="dashboard-user-icon">
            <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} className="dashboard-user-button">
              <PersonIcon className="dashboard-user-avatar" fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          classes={{ paper: 'dashboard-user-menu' }}
        >
          <Box className="dashboard-user-menu__header">
            <Typography className="dashboard-user-menu__name">{displayName}</Typography>
            <Typography className="dashboard-user-menu__email">{displayEmail}</Typography>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              setProfileOpen(true);
            }}
            className="dashboard-user-menu__item"
          >
            <ListItemIcon>
              <BadgeOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Session details
          </MenuItem>
          <MenuItem onClick={handleLogout} className="dashboard-user-menu__item">
            <ListItemIcon>
              <LogoutOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>

        <Drawer open={profileOpen} onClose={() => setProfileOpen(false)} anchor="right" classes={{ paper: 'dashboard-profile-drawer' }}>
          <Box className="dashboard-profile-drawer__content">
            <Typography className="dashboard-profile-dialog__title">Cognito session</Typography>

            <Stack spacing={2.25} className="dashboard-profile-drawer__fields">
              <TextField label="Name" value={displayName} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Email" value={displayEmail} fullWidth InputProps={{ readOnly: true }} />
              <TextField label="Organization" value={displayOrganization} fullWidth InputProps={{ readOnly: true }} />
              <Box>
                <Typography sx={{ mb: 1, fontSize: 13, fontWeight: 700, color: '#52607c', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Access groups
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {accessBadges.map((badge) => (
                    <Chip key={badge} label={badge} />
                  ))}
                </Stack>
              </Box>
              <Typography className="dashboard-profile-drawer__notice">
                User identity is managed by Cognito Hosted UI. If profile values need to change, update the Cognito user instead of editing them in the app.
              </Typography>
            </Stack>
          </Box>

          <Box className="dashboard-profile-dialog__actions">
            <Button variant="text" onClick={() => setProfileOpen(false)}>
              Close
            </Button>
            <Button variant="contained" onClick={handleLogout}>
              Sign out
            </Button>
          </Box>
        </Drawer>

        <VideoPlayer content={selectedContent} tierSelection={tierSelection} adPlaybackMode={adPlaybackMode} />
      </Box>
    </Box>
  );
}
