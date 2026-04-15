import React, { useMemo, useState } from 'react';
import { Box, MenuItem, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { appRoutes } from '../constants/routes';
import DashboardHeader from '../components/DashboardHeader';
import ContentGrid from '../features/gallery/ContentGrid';
import TierModeModal from '../features/gallery/TierModeModal';
import { getCategoryOptions, getVisibleContent } from '../services/contentService';
import { useSelectionStore } from '../store/selectionStore';

function GlassSection({ children, className = '', ...props }) {
  const combinedClassName = className ? `glass-section ${className}` : 'glass-section';

  return (
    <Box className={combinedClassName} {...props}>
      {children}
    </Box>
  );
}

export default function ContentGalleryPage() {
  const navigate = useNavigate();
  const { setSelectedContentId: setSelectedContentIdAction, setTierSelection: setTierSelectionAction, setAdPlaybackMode: setAdPlaybackModeAction } = useSelectionStore();
  const [category, setCategory] = useState('All');
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [demoStartDialogOpen, setDemoStartDialogOpen] = useState(false);
  const [tierSelection, setTierSelection] = useState('Tier 1');
  const [adPlaybackMode, setAdPlaybackMode] = useState('CTA Pause');
  const categoryOptions = useMemo(() => getCategoryOptions(), []);
  const visibleContent = useMemo(() => getVisibleContent(category), [category]);

  const handleOpenSelection = (contentId) => {
    setDemoStartDialogOpen(true);
    setSelectedContentId(contentId);
  };

  const handleCloseModal = () => {
    setDemoStartDialogOpen(false);
    setSelectedContentId(null);
  };

  const handleStart = () => {
    setSelectedContentIdAction(selectedContentId);
    setTierSelectionAction(tierSelection);
    setAdPlaybackModeAction(adPlaybackMode);
    setDemoStartDialogOpen(false);
    navigate(appRoutes.videoPlayer);
  };

  return (
    <Box className="dashboard-shell">
      <Box className="dashboard-container">
        <DashboardHeader />
        <TierModeModal
          open={demoStartDialogOpen}
          tierSelection={tierSelection}
          adPlaybackMode={adPlaybackMode}
          onClose={handleCloseModal}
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
          <ContentGrid content={visibleContent} selectedContentId={null} onSelect={handleOpenSelection} />
        </GlassSection>
      </Box>
    </Box>
  );
}
