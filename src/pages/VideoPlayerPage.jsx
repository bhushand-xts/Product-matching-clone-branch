import React, { useState } from 'react';
import {
  Box,
  Button,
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
import { useDispatch, useSelector } from 'react-redux';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonIcon from '@mui/icons-material/Person';
import kervLogo from '../assets/kerv-logo.svg';
import VideoPlayer from '../features/player/VideoPlayer';
import { contentLibrary } from '../services/contentService';
import { persistSessionProfile, signOutFromCognito } from '../services/authService';
import { updateUserProfile } from '../store/authStore';

export default function VideoPlayerPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { contentId, tierSelection, adPlaybackMode } = useSelector((state) => state.selection);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const selectedContent = contentLibrary.find((item) => item.id === contentId) ?? contentLibrary[0];
  const displayName = user?.name || 'KERV User';
  const displayEmail = user?.email || 'Pending email claim';

  const handleLogout = () => {
    setMenuAnchor(null);
    signOutFromCognito();
  };

  const handleOpenProfile = () => {
    setMenuAnchor(null);
    setProfileForm({
      name: displayName,
      email: displayEmail,
    });
    setProfileOpen(true);
  };

  const handleCloseProfile = () => {
    setProfileOpen(false);
    setProfileForm({ name: '', email: '' });
  };

  const handleProfileFieldChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSaveProfile = () => {
    const nextProfile = {
      name: profileForm.name.trim() || displayName,
      email: profileForm.email.trim() || displayEmail,
    };

    persistSessionProfile(nextProfile);
    dispatch(updateUserProfile(nextProfile));
    handleCloseProfile();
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
            onClick={handleOpenProfile}
            className="dashboard-user-menu__item"
          >
            <ListItemIcon>
              <BadgeOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem onClick={handleLogout} className="dashboard-user-menu__item">
            <ListItemIcon>
              <LogoutOutlinedIcon fontSize="small" />
            </ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>

        <Drawer open={profileOpen} onClose={handleCloseProfile} anchor="right" classes={{ paper: 'dashboard-profile-drawer' }}>
          <Box className="dashboard-profile-drawer__content">
            <Typography className="dashboard-profile-dialog__title">Profile</Typography>

            <Stack spacing={2.25} className="dashboard-profile-drawer__fields">
              <TextField label="Name" name="name" value={profileForm.name} onChange={handleProfileFieldChange} fullWidth />
              <TextField label="Email" name="email" type="email" value={profileForm.email} onChange={handleProfileFieldChange} fullWidth />
            </Stack>
          </Box>

          <Box className="dashboard-profile-dialog__actions">
            <Button variant="text" onClick={handleCloseProfile}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSaveProfile}>
              Save
            </Button>
          </Box>
        </Drawer>

        <VideoPlayer content={selectedContent} tierSelection={tierSelection} adPlaybackMode={adPlaybackMode} />
      </Box>
    </Box>
  );
}
