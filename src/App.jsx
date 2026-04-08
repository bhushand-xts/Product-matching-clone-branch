import React from 'react';
import { Box } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import AuthProvider from './providers/AuthProvider';
import AppRoutes from './routes';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <Box className="app-shell">
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </Box>
    </AuthProvider>
  );
}
