import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TierModeModal from '../features/gallery/TierModeModal';
import { tiers } from '../constants/tiers';
import { playModes } from '../constants/playModes';

const defaultProps = {
  open: true,
  tierSelection: tiers[0],
  adPlaybackMode: playModes[0],
  onClose: vi.fn(),
  onStart: vi.fn(),
  onTierSelectionChange: vi.fn(),
  onAdPlaybackModeChange: vi.fn(),
};

describe('TierModeModal', () => {
  it('renders when open', () => {
    render(<TierModeModal {...defaultProps} />);
    expect(screen.getByText(/Please select the Tier-level/i)).toBeInTheDocument();
  });

  it('does not render content when closed', () => {
    render(<TierModeModal {...defaultProps} open={false} />);
    expect(screen.queryByText(/Please select the Tier-level/i)).not.toBeInTheDocument();
  });

  it('shows current tier and mode selections', () => {
    render(<TierModeModal {...defaultProps} />);
    expect(screen.getByText(tiers[0])).toBeInTheDocument();
    expect(screen.getByText(playModes[0])).toBeInTheDocument();
  });

  it('calls onClose when Cancel is clicked', () => {
    const onClose = vi.fn();
    render(<TierModeModal {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('calls onStart when Start is clicked', () => {
    const onStart = vi.fn();
    render(<TierModeModal {...defaultProps} onStart={onStart} />);
    fireEvent.click(screen.getByText('Start'));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<TierModeModal {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByLabelText('Close start demo dialog'));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
