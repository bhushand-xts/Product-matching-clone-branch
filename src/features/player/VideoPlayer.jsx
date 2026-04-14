import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { playModes } from '../../constants/playModes';
import { appRoutes } from '../../constants/routes';
import { tiers } from '../../constants/tiers';
import { fetchTierJsonText } from '../../services/tierJsonService';
import { setAdPlaybackMode, setTierSelection } from '../../store/selectionStore';
import { getSceneStartSeconds, getScenesFromPayload, getTaxonomyOptionsFromPayload, normalizeTaxonomyScenes } from './videoPlayerTaxonomy';

const panelConfig = [
  { key: 'taxonomy', label: 'Taxonomies', icon: AccountTreeOutlinedIcon },
  { key: 'products', label: 'Products', icon: ShoppingCartOutlinedIcon },
  { key: 'json', label: 'JSON', icon: CodeOutlinedIcon },
];

const fallbackProductMatches = [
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

const formatTimestamp = (totalSeconds) => {
  if (!Number.isFinite(totalSeconds)) {
    return '00:00';
  }

  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const getValueAtPath = (source, path) =>
  String(path)
    .split('.')
    .reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), source);

const getFirstDefinedValue = (source, paths, fallback = undefined) => {
  for (const path of paths) {
    const value = getValueAtPath(source, path);
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return fallback;
};

const getSceneMetadata = (scene) =>
  getFirstDefinedValue(scene, ['video_metadata', 'videoMetadata', 'metadata'], {});

const getSceneProductEntries = (scene) => {
  const metadata = getSceneMetadata(scene);
  const candidateArrays = [
    getFirstDefinedValue(scene, ['products', 'product_matches', 'productMatches', 'matched_products', 'matchedProducts'], []),
    getFirstDefinedValue(metadata, ['products', 'product_matches', 'productMatches', 'matched_products', 'matchedProducts'], []),
  ];

  const firstMatch = candidateArrays.find((items) => Array.isArray(items) && items.length > 0);
  return Array.isArray(firstMatch) ? firstMatch : [];
};

const normalizeProducts = (payload, fallbackImage) => {
  const scenes = getScenesFromPayload(payload);
  const derivedProducts = scenes.flatMap((scene, sceneIndex) => {
    const startSeconds = getSceneStartSeconds(scene, sceneIndex * 300);
    const products = getSceneProductEntries(scene);

    return products.map((product, productIndex) => ({
        title: getFirstDefinedValue(product, ['title', 'name', 'product_name', 'productName', 'label'], `Product ${productIndex + 1}`),
        description: getFirstDefinedValue(product, ['description', 'reasoning', 'summary', 'copy'], 'No product description available.'),
        image: getFirstDefinedValue(product, ['image', 'thumbnail', 'image_url', 'imageUrl'], fallbackImage),
        scene: `Scene ${sceneIndex + 1} - ${formatTimestamp(startSeconds)}`,
        startSeconds,
        endSeconds: undefined,
        sceneIndex,
      }));
  });

  if (derivedProducts.length === 0) {
    return fallbackProductMatches.map((product, index) => ({
      ...product,
      startSeconds: index < 3 ? 0 : 320,
      endSeconds: index < 3 ? 320 : Number.MAX_SAFE_INTEGER,
      sceneIndex: index < 3 ? 0 : 1,
    }));
  }

  return derivedProducts.map((product, index, array) => ({
    ...product,
    endSeconds: array[index + 1]?.startSeconds ?? Number.MAX_SAFE_INTEGER,
  }));
};

function PanelToggleButton({ label, icon, active, onClick }) {
  const PanelIcon = icon;

  return (
    <IconButton
      onClick={onClick}
      className={active ? 'vp-tab-btn vp-tab-btn--active' : 'vp-tab-btn'}
      aria-pressed={active}
      aria-label={label}
      data-testid={label}
    >
      <PanelIcon fontSize="small" />
    </IconButton>
  );
}

function TaxonomyContent({ taxonomyOptions, selectedTaxonomy, onTaxonomyChange, taxonomyScenes, sceneRefs }) {
  return (
    <>
      <TextField select fullWidth size="small" label="Taxonomies" value={selectedTaxonomy} onChange={(event) => onTaxonomyChange(event.target.value)}>
        {taxonomyOptions.map((option) => (
          <MenuItem key={option} value={option}>{option}</MenuItem>
        ))}
      </TextField>

      <Box className="vp-taxonomy-list">
        {taxonomyScenes.map((scene, index) => (
          <Box key={`${scene.title}-${index}`} className="vp-taxonomy-scene" ref={(element) => {
            if (sceneRefs) {
              sceneRefs.current[index] = element;
            }
          }}>
            <Typography className="vp-taxonomy-scene__hero">{scene.title}</Typography>
            <Typography className="vp-taxonomy-label">{scene.taxonomyLabel}</Typography>
            <Typography className={`vp-taxonomy-pill ${selectedTaxonomy === 'Audio Transcript' ? 'vp-taxonomy-pill--transparent' : ''}`}>{scene.taxonomyValue}</Typography>
            {scene.considered ? (
              <>
                <Typography className="vp-taxonomy-label">Considered:</Typography>
                <Typography className="vp-taxonomy-copy">{scene.considered}</Typography>
              </>
            ) : null}
            {scene.reasoning ? (
              <>
                <Typography className="vp-taxonomy-label">Reasoning:</Typography>
                <Typography className="vp-taxonomy-copy">{scene.reasoning}</Typography>
              </>
            ) : null}
            {scene.textData ? (
              <>
                <Typography className="vp-taxonomy-label">Text Data:</Typography>
                <Typography className="vp-taxonomy-copy">{scene.textData}</Typography>
              </>
            ) : null}
            {scene.musicEmotion ? (
              <>
                <Typography className="vp-taxonomy-label">Music Emotion:</Typography>
                <Typography className="vp-taxonomy-copy">{scene.musicEmotion}</Typography>
              </>
            ) : null}
          </Box>
        ))}
      </Box>
    </>
  );
}

function ProductContent({ products, productRefs }) {
  return (
    <Box className="vp-product-list">
      {products.map((product, index) => (
        <Box key={`${product.title}-${index}`} className="vp-product-card" ref={(element) => {
          if (productRefs) {
            productRefs.current[index] = element;
          }
        }}>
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

function JsonContent({ jsonText }) {
  return <Box component="pre" className="vp-json-block">{jsonText}</Box>;
}

function SidePanel({
  panelKey,
  title,
  onClose,
  onExpand,
  jsonText,
  taxonomyOptions,
  selectedTaxonomy,
  onTaxonomyChange,
  taxonomyScenes,
  sceneRefs,
  products,
  productRefs,
}) {
  if (panelKey === 'taxonomy') {
    return (
      <Box className="vp-side-panel">
        <Box className="vp-side-panel__header">
          <Box className="vp-side-panel__heading">
            <AccountTreeOutlinedIcon fontSize="small" />
            <Typography>{title}</Typography>
          </Box>
          <Box className="vp-side-panel__actions">
            <IconButton size="small" onClick={onExpand} aria-label={`Expand ${title}`}>
              <OpenInFullOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={onClose} aria-label={`Close ${title}`}>
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box className="vp-side-panel__body">
          <TaxonomyContent
            taxonomyOptions={taxonomyOptions}
            selectedTaxonomy={selectedTaxonomy}
            onTaxonomyChange={onTaxonomyChange}
            taxonomyScenes={taxonomyScenes}
            sceneRefs={sceneRefs}
          />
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
            <IconButton size="small" onClick={onExpand} aria-label={`Expand ${title}`}>
              <OpenInFullOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={onClose} aria-label={`Close ${title}`}>
              <CloseOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box className="vp-side-panel__body">
          <ProductContent products={products} productRefs={productRefs} />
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
          <IconButton size="small" onClick={onExpand} aria-label={`Expand ${title}`}>
            <OpenInFullOutlinedIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose} aria-label={`Close ${title}`}>
            <CloseOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Box className="vp-side-panel__body">
        <JsonContent jsonText={jsonText} />
      </Box>
    </Box>
  );
}

export default function VideoPlayer({ content, tierSelection, adPlaybackMode }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const videoRef = useRef(null);
  const sceneRefs = useRef([]);
  const productRefs = useRef([]);
  const [topExpanded, setTopExpanded] = useState(true);
  const [openPanels, setOpenPanels] = useState([]);
  const [expandedPanelKey, setExpandedPanelKey] = useState(null);
  const [jsonText, setJsonText] = useState('Loading JSON...');
  const [jsonPayload, setJsonPayload] = useState(null);
  const [selectedTaxonomy, setSelectedTaxonomy] = useState('Emotion');
  const [videoTime, setVideoTime] = useState(0);
  const [wasPlaying, setWasPlaying] = useState(false);

  const activePanels = useMemo(() => panelConfig.filter((panel) => openPanels.includes(panel.key)), [openPanels]);
  const expandedPanel = panelConfig.find((panel) => panel.key === expandedPanelKey) ?? null;
  const taxonomyOptions = useMemo(() => getTaxonomyOptionsFromPayload(jsonPayload), [jsonPayload]);
  const resolvedTaxonomy = taxonomyOptions.includes(selectedTaxonomy) ? selectedTaxonomy : taxonomyOptions[0] || 'IAB Taxonomy';
  const taxonomyScenes = useMemo(
    () => normalizeTaxonomyScenes(jsonPayload, resolvedTaxonomy),
    [jsonPayload, resolvedTaxonomy],
  );
  const productMatches = useMemo(
    () => normalizeProducts(jsonPayload, content?.thumbnail),
    [jsonPayload, content?.thumbnail],
  );
  const activeSceneIndex = useMemo(
    () => taxonomyScenes.findIndex((scene) => videoTime >= scene.startSeconds && videoTime < scene.endSeconds),
    [taxonomyScenes, videoTime],
  );
  const activeProductIndex = useMemo(
    () => productMatches.findIndex((product) => videoTime >= product.startSeconds && videoTime < product.endSeconds),
    [productMatches, videoTime],
  );
  const wasPlayingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadTierJson = async () => {
      setJsonText('Loading JSON...');

      try {
        const nextJsonResult = await fetchTierJsonText(tierSelection);

        if (!cancelled) {
          setJsonPayload(nextJsonResult.payload);
          setJsonText(nextJsonResult.text || 'JSON URL is not configured.');
        }
      } catch (error) {
        if (!cancelled) {
          setJsonPayload(null);
          setJsonText(error instanceof Error ? error.message : 'Unable to load JSON.');
        }
      }
    };

    loadTierJson();

    return () => {
      cancelled = true;
    };
  }, [tierSelection]);

  useEffect(() => {
    const activeSceneElement = sceneRefs.current[activeSceneIndex];

    if (activeSceneElement) {
      activeSceneElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeSceneIndex]);

  useEffect(() => {
    const activeProductElement = productRefs.current[activeProductIndex];

    if (activeProductElement) {
      activeProductElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeProductIndex]);

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }

    if (expandedPanelKey) {
      wasPlayingRef.current = !videoRef.current.paused;
      videoRef.current.pause();
    } else if (wasPlayingRef.current) {
      videoRef.current.play();
    }
  }, [expandedPanelKey]);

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
        <AccordionSummary component="div" expandIcon={<ExpandMoreIcon />} className="vp-top-accordion__summary">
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
              {content?.video ? (
                <video
                  ref={videoRef}
                  src={content.video}
                  poster={content?.thumbnail}
                  className="vp-video-image"
                  controls
                  playsInline
                  preload="metadata"
                  onTimeUpdate={(event) => setVideoTime(event.currentTarget.currentTime || 0)}
                />
              ) : (
                <Box component="img" src={content?.thumbnail} alt={content?.title || 'Selected content'} className="vp-video-image" />
              )}
              {!content?.video ? <Box className="vp-video-cta" /> : null}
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
            jsonText={jsonText}
            taxonomyOptions={taxonomyOptions}
            selectedTaxonomy={resolvedTaxonomy}
            onTaxonomyChange={setSelectedTaxonomy}
            taxonomyScenes={taxonomyScenes}
            sceneRefs={sceneRefs}
            products={productMatches}
            productRefs={productRefs}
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
                <IconButton size="small" onClick={() => setExpandedPanelKey(null)} aria-label={`Close expanded ${expandedPanel.label}`}>
                  <CloseOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
            <Box className="vp-modal__body">
              {expandedPanel.key === 'taxonomy' && (
                <TaxonomyContent
                  taxonomyOptions={taxonomyOptions}
                  selectedTaxonomy={resolvedTaxonomy}
                  onTaxonomyChange={setSelectedTaxonomy}
                  taxonomyScenes={taxonomyScenes}
                />
              )}
              {expandedPanel.key === 'products' && <ProductContent products={productMatches} />}
              {expandedPanel.key === 'json' && <JsonContent jsonText={jsonText} />}
            </Box>
          </Box>
        ) : null}
      </Dialog>
    </Box>
  );
}
