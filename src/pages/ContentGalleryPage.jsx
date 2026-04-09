import React, { useMemo, useState } from 'react';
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
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonIcon from '@mui/icons-material/Person';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { appRoutes } from '../constants/routes';
import kervLogo from '../assets/kerv-logo.svg';
import ContentGrid from '../features/gallery/ContentGrid';
import TierModeModal from '../features/gallery/TierModeModal';
import { getCategoryOptions, getVisibleContent } from '../services/contentService';
import { persistSessionProfile, signOutFromCognito } from '../services/authService';
import {
  setAdPlaybackMode as setAdPlaybackModeAction,
  setSelectedContentId as setSelectedContentIdAction,
  setTierSelection as setTierSelectionAction,
} from '../store/selectionStore';
import { updateUserProfile } from '../store/authStore';

function GlassSection({ children, className = '', ...props }) {
  const combinedClassName = className ? `glass-section ${className}` : 'glass-section';

  return (
    <Box className={combinedClassName} {...props}>
      {children}
    </Box>
  );
}

export default function ContentGalleryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [category, setCategory] = useState('All');
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [demoStartDialogOpen, setDemoStartDialogOpen] = useState(false);
  const [tierSelection, setTierSelection] = useState('Tier 1');
  const [adPlaybackMode, setAdPlaybackMode] = useState('CTA Pause');
  const categoryOptions = useMemo(() => getCategoryOptions(), []);
  const visibleContent = useMemo(() => getVisibleContent(category), [category]);
  const displayName = user?.name || 'KERV User';
  const displayEmail = user?.email || 'Pending email claim';

  const handleOpenSelection = (contentId) => {
    setSelectedContentId(contentId);
    setDemoStartDialogOpen(true);
  };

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

  const handleStart = () => {
    dispatch(setSelectedContentIdAction(selectedContentId));
    dispatch(setTierSelectionAction(tierSelection));
    dispatch(setAdPlaybackModeAction(adPlaybackMode));
    setDemoStartDialogOpen(false);
    navigate(appRoutes.videoPlayer);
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

        <TierModeModal
          open={demoStartDialogOpen}
          tierSelection={tierSelection}
          adPlaybackMode={adPlaybackMode}
          onClose={() => setDemoStartDialogOpen(false)}
          onStart={handleStart}
          onTierSelectionChange={setTierSelection}
          onAdPlaybackModeChange={setAdPlaybackMode}
        />

        <GlassSection className="dashboard-section-card dashboard-section-card--hero">
          <Typography component="h1" className="dashboard-hero-title">
            Content Selection
          </Typography>

          <Box className="dashboard-hero-filter">
            <TextField
              select
              fullWidth
              label="Content Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="dashboard-category-select"
              size="small"
              SelectProps={{ displayEmpty: false }}
            >
              {categoryOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </GlassSection>

        <GlassSection className="dashboard-section-card dashboard-section-card--library">
          <ContentGrid content={visibleContent} selectedContentId={selectedContentId} onSelect={handleOpenSelection} />
        </GlassSection>
      </Box>
    </Box>
  );
}
