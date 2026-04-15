import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ContentTile from '../features/gallery/ContentTile';
import ContentGrid from '../features/gallery/ContentGrid';

const mockItem = { id: 1, title: 'Test Show', thumbnail: '/thumb.png', category: 'Drama' };
const mockItem2 = { id: 2, title: 'Another Show', thumbnail: '/thumb2.png', category: 'Comedy' };

// ─── ContentTile ──────────────────────────────────────────────────────────────

describe('ContentTile', () => {
  it('renders title and thumbnail', () => {
    render(<ContentTile item={mockItem} active={false} onSelect={vi.fn()} />);
    expect(screen.getByText('Test Show')).toBeInTheDocument();
    expect(screen.getByAltText('Test Show')).toHaveAttribute('src', '/thumb.png');
  });

  it('applies active class when active is true', () => {
    const { container } = render(<ContentTile item={mockItem} active={true} onSelect={vi.fn()} />);
    expect(container.firstChild).toHaveClass('content-card--active');
  });

  it('does not apply active class when active is false', () => {
    const { container } = render(<ContentTile item={mockItem} active={false} onSelect={vi.fn()} />);
    expect(container.firstChild).not.toHaveClass('content-card--active');
  });

  it('calls onSelect with item id on click', () => {
    const onSelect = vi.fn();
    render(<ContentTile item={mockItem} active={false} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it('calls onSelect on Enter key', () => {
    const onSelect = vi.fn();
    render(<ContentTile item={mockItem} active={false} onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it('calls onSelect on Space key', () => {
    const onSelect = vi.fn();
    render(<ContentTile item={mockItem} active={false} onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it('does not call onSelect on other keys', () => {
    const onSelect = vi.fn();
    render(<ContentTile item={mockItem} active={false} onSelect={onSelect} />);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Tab' });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('has tabIndex 0 for keyboard accessibility', () => {
    render(<ContentTile item={mockItem} active={false} onSelect={vi.fn()} />);
    expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');
  });
});

// ─── ContentGrid ──────────────────────────────────────────────────────────────

describe('ContentGrid', () => {
  it('renders all content items', () => {
    render(<ContentGrid content={[mockItem, mockItem2]} selectedContentId={null} onSelect={vi.fn()} />);
    expect(screen.getByText('Test Show')).toBeInTheDocument();
    expect(screen.getByText('Another Show')).toBeInTheDocument();
  });

  it('shows empty state when content is empty', () => {
    render(<ContentGrid content={[]} selectedContentId={null} onSelect={vi.fn()} />);
    expect(screen.getByText('No matching content found')).toBeInTheDocument();
  });

  it('passes active=true to the selected tile', () => {
    render(<ContentGrid content={[mockItem, mockItem2]} selectedContentId={1} onSelect={vi.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveClass('content-card--active');
    expect(buttons[1]).not.toHaveClass('content-card--active');
  });

  it('calls onSelect when a tile is clicked', () => {
    const onSelect = vi.fn();
    render(<ContentGrid content={[mockItem]} selectedContentId={null} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});
