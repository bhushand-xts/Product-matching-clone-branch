import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DashboardHeader from '../components/DashboardHeader';
import { useAuthStore } from '../store/authStore';
import * as authService from '../services/authService';

vi.mock('../services/authService', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    signOutFromCognito: vi.fn(),
    persistSessionProfile: vi.fn(),
  };
});

vi.mock('../assets/kerv-logo.svg', () => ({ default: 'kerv-logo.svg' }));

const mockUpdateUserProfile = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({
    user: { name: 'Test User', email: 'test@example.com' },
    updateUserProfile: mockUpdateUserProfile,
  });
});

describe('DashboardHeader', () => {
  it('renders brand title', () => {
    render(<DashboardHeader />);
    expect(screen.getByText('Sales Demo Tool')).toBeInTheDocument();
  });

  it('renders kerv logo', () => {
    render(<DashboardHeader />);
    expect(screen.getByAltText('Kerv logo')).toBeInTheDocument();
  });

  it('shows user name and email in menu after clicking avatar', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('shows fallback name when user is null', () => {
    useAuthStore.setState({ user: null, updateUserProfile: mockUpdateUserProfile });
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('KERV User')).toBeInTheDocument();
    expect(screen.getByText('Pending email claim')).toBeInTheDocument();
  });

  it('calls signOutFromCognito on Sign out click', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Sign out'));
    expect(authService.signOutFromCognito).toHaveBeenCalledOnce();
  });

  it('opens profile drawer on Profile click', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Profile'));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('closes profile drawer on Cancel', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Profile'));
    // Save button only exists when drawer is open
    expect(screen.getByText('Save')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    // After close, Save button is gone (drawer unmounts actions)
    expect(screen.queryByRole('button', { name: /save/i })).not.toBeInTheDocument();
  });

  it('saves profile and calls updateUserProfile', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Profile'));
    fireEvent.change(screen.getByLabelText('Name'), { target: { name: 'name', value: 'New Name' } });
    fireEvent.click(screen.getByText('Save'));
    expect(authService.persistSessionProfile).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'New Name' }),
    );
    expect(mockUpdateUserProfile).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'New Name' }),
    );
  });

  it('falls back to displayName when name field is empty on save', () => {
    render(<DashboardHeader />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Profile'));
    fireEvent.change(screen.getByLabelText('Name'), { target: { name: 'name', value: '   ' } });
    fireEvent.click(screen.getByText('Save'));
    expect(authService.persistSessionProfile).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Test User' }),
    );
  });
});
