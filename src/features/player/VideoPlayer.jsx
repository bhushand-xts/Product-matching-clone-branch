import React, { useMemo, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Dialog,
  Divider,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import FullscreenOutlinedIcon from '@mui/icons-material/FullscreenOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import OpenInFullOutlinedIcon from '@mui/icons-material/OpenInFullOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { playModes } from '../../constants/playModes';
import { appRoutes } from '../../constants/routes';
import { tiers } from '../../constants/tiers';
import { setAdPlaybackMode, setTierSelection } from '../../store/selectionStore';

const panelConfig = [
  { key: 'taxonomy', label: 'Taxonomies', icon: AccountTreeOutlinedIcon },
  { key: 'products', label: 'Products', icon: ShoppingCartOutlinedIcon },
  { key: 'json', label: 'JSON', icon: CodeOutlinedIcon },
];

const taxonomyScenes = [
  {
    title: 'Scene 1',
    range: '0:00',
    emotion: 'Emotion (0.74)',
    considered: 'Curiosity, Uplifting, Unknown',
    reasoning:
      'A logo/title card paired with dreamy music conveys a serene, dreamy setup rather than an active narrative emotion.',
    textData: 'Mox',
    musicEmotion: 'Dreamy (0.90)',
  },
  {
    title: 'Scene 2',
    range: '5:20',
    emotion: 'Focused (0.81)',
    considered: 'Determined, Calm, Unknown',
    reasoning: 'Long stable shots and low-motion framing suggest concentration and task-oriented behavior.',
    textData: 'Wall Paint',
    musicEmotion: 'Motivational (0.84)',
  },
  {
    title: 'Scene 3',
    range: '12:45',
    emotion: 'Uplifting (0.77)',
    considered: 'Positive, Bright, Unknown',
    reasoning: 'The color lift and reveal-style composition signal a positive transition and elevated mood.',
    textData: 'Storage Bin',
    musicEmotion: 'Warm Pop (0.71)',
  },
];

const productMatches = [
  {
    title: 'Bed',
    description: 'Sturdy and stylish, holds a vast collection of books.',
    image: '/assets/posters/everybody-loves-raymond.png',
    scene: 'Scene 1 - 00:00',
  },
  {
    title: 'Chair',
    description: 'Sturdy and stylish, holds a vast collection of books.',
    image: '/assets/posters/ap-bio.png',
    scene: 'Scene 1 - 00:00',
  },
  {
    title: 'Desk',
    description: 'Sturdy and stylish, holds a vast collection of books.',
    image: '/assets/posters/yellowstone.png',
    scene: 'Scene 1 - 00:00',
  },
  {
    title: 'Desk 2',
    description: 'Sturdy and stylish, holds a vast collection of books.',
    image: '/assets/posters/below-deck.png',
    scene: 'Scene 2 - 05:20',
  },
  {
    title: 'Lamp',
    description: 'Modern accent lamp with soft warm tone.',
    image: '/assets/posters/ted.png',
    scene: 'Scene 2 - 05:20',
  },
  {
    title: 'Storage Bin',
    description: 'Compact and durable storage utility piece.',
    image: '/assets/posters/big-brother.png',
    scene: 'Scene 2 - 05:20',
  },
];

const jsonData = `Scene 1 @ 00:00
{
  "video_id": "cabbcae2-d527-406c-abbd-a5cc0269bbab",
  "ext_id": "scene-1",
  "duration_in_seconds": 320,
  "aspect_ratio": "16:9",
  "video_metadata": {
    "scene": "Scene 1",
    "sentiment_analysis": [
      {
        "name": "Emotion",
        "count": 185,
        "screen_time": 320
      }
    ],
    "text_data": "Mox",
    "considered": "Curiosity, Uplifting, Unknown"
  }
}

Scene 2 @ 05:20
{
  "video_id": "cabbcae2-d527-406c-abbd-a5cc0269bbab",
  "ext_id": "scene-2",
  "duration_in_seconds": 300,
  "aspect_ratio": "16:9",
  "video_metadata": {
    "scene": "Scene 2",
    "sentiment_analysis": [
      {
        "name": "Emotion",
        "count": 164,
        "screen_time": 300
      }
    ],
    "text_data": "Wall Paint",
    "considered": "Determined, Calm, Unknown"
  }
}`;

function PanelToggleButton({ label, icon, active, onClick }) {
  const PanelIcon = icon;

  return (
    <IconButton
      onClick={onClick}
      className={active ? 'vp-tab-btn vp-tab-btn--active' : 'vp-tab-btn'}
      aria-pressed={active}
      aria-label={label}
    >
      <PanelIcon fontSize="small" />
    </IconButton>
  );
}

function TaxonomyContent() {
  return (
    <>
      <TextField select fullWidth size="small" label="Taxonomies" defaultValue="Emotion">
        <MenuItem value="Emotion">Emotion</MenuItem>
        <MenuItem value="Objects">Objects</MenuItem>
        <MenuItem value="Music">Music</MenuItem>
      </TextField>

      <Box className="vp-taxonomy-list">
        {taxonomyScenes.map((scene) => (
          <Box key={scene.title} className="vp-taxonomy-scene">
            <Typography className="vp-taxonomy-scene__hero">{scene.title}</Typography>
            <Typography className="vp-taxonomy-label">Emotion</Typography>
            <Typography className="vp-taxonomy-pill">{scene.emotion}</Typography>
            <Typography className="vp-taxonomy-label">Considered:</Typography>
            <Typography className="vp-taxonomy-copy">{scene.considered}</Typography>
            <Typography className="vp-taxonomy-label">Reasoning:</Typography>
            <Typography className="vp-taxonomy-copy">{scene.reasoning}</Typography>
            <Typography className="vp-taxonomy-label">Text Data:</Typography>
            <Typography className="vp-taxonomy-copy">{scene.textData}</Typography>
            <Typography className="vp-taxonomy-label">Music Emotion:</Typography>
            <Typography className="vp-taxonomy-copy">{scene.musicEmotion}</Typography>
          </Box>
        ))}
      </Box>
    </>
  );
}

function ProductContent() {
  return (
    <Box className="vp-product-list">
      {productMatches.map((product) => (
        <Box key={product.title} className="vp-product-card">
          <Box component="img" src={product.image} alt={product.title} className="vp-product-card__image" />
          <Box className="vp-product-card__content">
            <Typography className="vp-product-card__title">{product.title}</Typography>
            <Typography className="vp-product-card__copy">{product.description}</Typography>
            <Typography className="vp-product-card__scene">{product.scene}</Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function JsonContent() {
  return <Box component="pre" className="vp-json-block">{jsonData}</Box>;
}

function SidePanel({ panelKey, title, onClose, onExpand }) {
  if (panelKey === 'taxonomy') {
    return (
      <Box className="vp-side-panel">
        <Box className="vp-side-panel__header">
          <Box className="vp-side-panel__heading">
            <AccountTreeOutlinedIcon fontSize="small" />
            <Typography>{title}</Typography>
          </Box>
          <Box className="vp-side-panel__actions">
            <IconButton size="small" onClick={onExpand}>
              <OpenInFullOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={onClose}>
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box className="vp-side-panel__body">
          <TaxonomyContent />
        </Box>
      </Box>
    );
  }

  if (panelKey === 'products') {
    return (
      <Box className="vp-side-panel">
        <Box className="vp-side-panel__header">
          <Box className="vp-side-panel__heading">
            <ShoppingCartOutlinedIcon fontSize="small" />
            <Typography>{title}</Typography>
          </Box>
          <Box className="vp-side-panel__actions">
            <IconButton size="small" onClick={onExpand}>
              <OpenInFullOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={onClose}>
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box className="vp-side-panel__body">
          <ProductContent />
        </Box>
      </Box>
    );
  }

  return (
    <Box className="vp-side-panel vp-side-panel--json">
      <Box className="vp-side-panel__header">
        <Box className="vp-side-panel__heading">
          <CodeOutlinedIcon fontSize="small" />
          <Typography>{title}</Typography>
        </Box>
        <Box className="vp-side-panel__actions">
          <IconButton size="small">
            <FileDownloadOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onExpand}>
            <OpenInFullOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose}>
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Box className="vp-side-panel__body">
        <JsonContent />
      </Box>
    </Box>
  );
}

export default function VideoPlayer({ content, tierSelection, adPlaybackMode }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [topExpanded, setTopExpanded] = useState(true);
  const [openPanels, setOpenPanels] = useState([]);
  const [expandedPanelKey, setExpandedPanelKey] = useState(null);

  const activePanels = useMemo(() => panelConfig.filter((panel) => openPanels.includes(panel.key)), [openPanels]);
  const expandedPanel = panelConfig.find((panel) => panel.key === expandedPanelKey) ?? null;

  const handleTierChange = (value) => {
    dispatch(setTierSelection(value));
  };

  const handleModeChange = (value) => {
    dispatch(setAdPlaybackMode(value));
  };

  const togglePanel = (panelKey) => {
    setOpenPanels((current) => (current.includes(panelKey) ? current.filter((key) => key !== panelKey) : [...current, panelKey]));
  };

  return (
    <Box className="vp-page">
      <Accordion expanded={topExpanded} onChange={(_, expanded) => setTopExpanded(expanded)} className="vp-top-accordion">
        <AccordionSummary expandIcon={<ExpandMoreIcon />} className="vp-top-accordion__summary">
          <Box className="vp-top-accordion__header">
            <button type="button" className="vp-back-btn" onClick={() => navigate(appRoutes.contentGallery)}>
              <ArrowBackIcon sx={{ fontSize: 16 }} />
              Back To Content Selection
            </button>
            <Typography className="vp-content-title">
              {content?.title ? `VOD. ${String(tierSelection).toUpperCase()} - ${String(adPlaybackMode).toUpperCase()}` : 'VOD PLAYER'}
            </Typography>
          </Box>
        </AccordionSummary>

        <AccordionDetails className="vp-top-accordion__details">
          <Box className="vp-controls-row">
            <TextField
              select
              size="small"
              label="Tier Selection"
              value={tierSelection}
              onChange={(event) => handleTierChange(event.target.value)}
              className="vp-select"
            >
              {tiers.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Ad Playback Mode"
              value={adPlaybackMode}
              onChange={(event) => handleModeChange(event.target.value)}
              className="vp-select"
            >
              {playModes.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Box className="dashboard-section-card vp-player-card">
        <Box className="vp-player-area">
          <Box className="vp-video-shell">
            <Box className="vp-video-frame">
              <Box component="img" src={content?.thumbnail} alt={content?.title || 'Selected content'} className="vp-video-image" />
              <Box className="vp-video-cta" />
              <Box className="vp-progress-wrap">
                <Box className="vp-progress-track" />
                <Box className="vp-progress-fill" />
                <Box className="vp-progress-thumb" />
              </Box>
              <Box className="vp-controls-footer">
                <Box className="vp-controls-footer__left">
                  <PlayArrowRoundedIcon sx={{ fontSize: 24 }} />
                  <Typography className="vp-controls-time">04:31 / 32:20</Typography>
                </Box>
                <Box className="vp-controls-footer__right">
                  <VolumeUpOutlinedIcon fontSize="small" />
                </Box>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ mt: 2 }} />

          <Box className="vp-tab-bar">
            {panelConfig.map((panel) => (
              <PanelToggleButton
                key={panel.key}
                label={panel.label}
                icon={panel.icon}
                active={openPanels.includes(panel.key)}
                onClick={() => togglePanel(panel.key)}
              />
            ))}
          </Box>
        </Box>

        {activePanels.map((panel) => (
          <SidePanel
            key={panel.key}
            panelKey={panel.key}
            title={panel.label}
            onClose={() => togglePanel(panel.key)}
            onExpand={() => setExpandedPanelKey(panel.key)}
          />
        ))}
      </Box>

      <Dialog
        open={Boolean(expandedPanel)}
        onClose={() => setExpandedPanelKey(null)}
        maxWidth={false}
        classes={{ paper: 'vp-modal' }}
      >
        {expandedPanel ? (
          <Box className={expandedPanel.key === 'json' ? 'vp-modal__surface vp-modal__surface--json' : 'vp-modal__surface'}>
            <Box className="vp-modal__header">
              <Box className="vp-side-panel__heading">
                {expandedPanel.key === 'taxonomy' && <AccountTreeOutlinedIcon fontSize="small" />}
                {expandedPanel.key === 'products' && <ShoppingCartOutlinedIcon fontSize="small" />}
                {expandedPanel.key === 'json' && <CodeOutlinedIcon fontSize="small" />}
                <Typography>{expandedPanel.label}</Typography>
              </Box>
              <Box className="vp-side-panel__actions">
                {expandedPanel.key === 'json' && (
                  <IconButton size="small">
                    <FileDownloadOutlinedIcon fontSize="small" />
                  </IconButton>
                )}
                <IconButton size="small" onClick={() => setExpandedPanelKey(null)}>
                  <CloseOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
            <Box className="vp-modal__body">
              {expandedPanel.key === 'taxonomy' && <TaxonomyContent />}
              {expandedPanel.key === 'products' && <ProductContent />}
              {expandedPanel.key === 'json' && <JsonContent />}
            </Box>
          </Box>
        ) : null}
      </Dialog>
    </Box>
  );
}
