import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import AccessPortal from './pages/AccessPortal';
import Dashboard from './pages/Dashboard';
import AppShell from './components/AppShell';
import './App.css';

export default function App() {
  return (
    <Provider store={store}>
      <AppShell>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AccessPortal />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </BrowserRouter>
      </AppShell>
    </Provider>
  );
}
