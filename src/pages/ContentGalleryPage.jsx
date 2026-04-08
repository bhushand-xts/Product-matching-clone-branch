import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import kervLogo from '../assets/kerv-logo.svg';
import ContentGrid from '../features/gallery/ContentGrid';
import TierModeModal from '../features/gallery/TierModeModal';
import { getCategoryOptions, getVisibleContent } from '../services/contentService';
import { signOutFromCognito, updateCurrentUserProfile, verifyCurrentUserAttribute } from '../services/authService';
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
  const { session, user } = useSelector((state) => state.auth);
  const [category, setCategory] = useState('All');
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationPendingValue, setVerificationPendingValue] = useState('');
  const [verificationSaving, setVerificationSaving] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [demoStartDialogOpen, setDemoStartDialogOpen] = useState(false);
  const [tierSelection, setTierSelection] = useState('Categorical Product Match');
  const [adPlaybackMode, setAdPlaybackMode] = useState('CTA Pause');
  const categoryOptions = useMemo(() => getCategoryOptions(), []);
  const visibleContent = useMemo(() => getVisibleContent(category), [category]);
  const displayName = user?.name || 'KERV User';
  const displayEmail = user?.email || 'Pending email claim';
  const displayOrganization = user?.organization || 'KERV Sales Demo';
  const accessBadges = Array.isArray(user?.access) && user.access.length > 0 ? user.access : ['Authorized User'];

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
    setProfileError('');
    setProfileSuccess('');
    setProfileForm({
      name: displayName,
      email: displayEmail,
    });
    setProfileOpen(true);
  };

  const handleProfileFieldChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCloseProfile = () => {
    setProfileOpen(false);
    setProfileForm({ name: '', email: '' });
    setProfileError('');
    setProfileSuccess('');
  };

  const handleSaveProfile = async () => {
    const nextName = profileForm.name.trim() || displayName;
    const nextEmail = profileForm.email.trim() || displayEmail;
    const updates = {};

    if (nextName !== displayName) {
      updates.name = nextName;
    }

    if (nextEmail !== displayEmail) {
      updates.email = nextEmail;
    }

    if (!updates.name && !updates.email) {
      setProfileSuccess('No profile changes to save.');
      setProfileError('');
      return;
    }

    setProfileSaving(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const result = await updateCurrentUserProfile(session, updates);
      if (result.session?.user) {
        dispatch(updateUserProfile(result.session.user));
      } else {
        dispatch(updateUserProfile(updates));
      }

      if (updates.email && result.codeDeliveryDetails.some((item) => item.AttributeName === 'email')) {
        setVerificationPendingValue(nextEmail);
        setVerificationCode('');
        setVerificationError('');
        setVerificationOpen(true);
        setProfileSuccess('Profile saved. Enter the verification code sent to your email to finish the email update.');
      } else {
        setProfileSuccess('Profile updated successfully.');
      }

      setProfileOpen(false);
    } catch (error) {
      const message = error.message || 'Unable to update your profile.';
      setProfileError(message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verificationCode.trim()) {
      setVerificationError('Enter the verification code from your email.');
      return;
    }

    setVerificationSaving(true);
    setVerificationError('');

    try {
      const nextSession = await verifyCurrentUserAttribute(session, 'email', verificationCode.trim());
      if (nextSession?.user) {
        dispatch(updateUserProfile(nextSession.user));
      }
      setVerificationOpen(false);
      setVerificationCode('');
      setProfileSuccess(`Email updated to ${verificationPendingValue}.`);
      setVerificationPendingValue('');
    } catch (error) {
      setVerificationError(error.message || 'Unable to verify your email.');
    } finally {
      setVerificationSaving(false);
    }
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
              {profileError ? <Alert severity="error">{profileError}</Alert> : null}
              {profileSuccess ? <Alert severity="success">{profileSuccess}</Alert> : null}
              <TextField label="Name" name="name" value={profileForm.name} onChange={handleProfileFieldChange} fullWidth />
              <TextField label="Email" name="email" type="email" value={profileForm.email} onChange={handleProfileFieldChange} fullWidth />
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
              <Typography className="dashboard-profile-drawer__meta">
                Organization: {displayOrganization}
              </Typography>
            </Stack>
          </Box>

          <Box className="dashboard-profile-dialog__actions">
            <Button variant="text" onClick={handleCloseProfile}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSaveProfile} disabled={profileSaving}>
              {profileSaving ? 'Saving...' : 'Save'}
            </Button>
          </Box>
        </Drawer>

        <Dialog open={verificationOpen} onClose={() => setVerificationOpen(false)} fullWidth maxWidth="xs">
          <DialogTitle>Verify email</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Typography variant="body2">
                Enter the verification code sent to {verificationPendingValue || 'your email'} to finish the update.
              </Typography>
              {verificationError ? <Alert severity="error">{verificationError}</Alert> : null}
              <TextField
                label="Verification code"
                value={verificationCode}
                onChange={(event) => setVerificationCode(event.target.value)}
                fullWidth
                size="small"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button variant="text" onClick={() => setVerificationOpen(false)} disabled={verificationSaving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleVerifyEmail} disabled={verificationSaving}>
              {verificationSaving ? 'Verifying...' : 'Verify'}
            </Button>
          </DialogActions>
        </Dialog>

        <TierModeModal
          open={demoStartDialogOpen}
          tierSelection={tierSelection}
          adPlaybackMode={adPlaybackMode}
          onClose={() => setDemoStartDialogOpen(false)}
          onStart={() => setDemoStartDialogOpen(false)}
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
