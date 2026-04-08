import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { appRoutes } from '../constants/routes';
import AuthCallback from '../pages/AuthCallback';
import ContentGalleryPage from '../pages/ContentGalleryPage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import VideoPlayerPage from '../pages/VideoPlayerPage';
import ProtectedRoute from './ProtectedRoute';
import { useSelector } from 'react-redux';

function HomeRedirect() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  return <Navigate to={isAuthenticated ? appRoutes.contentGallery : appRoutes.login} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={appRoutes.home} element={<HomeRedirect />} />
      <Route path={appRoutes.login} element={<LoginPage />} />
      <Route path={appRoutes.authCallback} element={<AuthCallback />} />
      <Route
        path={appRoutes.contentGallery}
        element={
          <ProtectedRoute>
            <ContentGalleryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={appRoutes.videoPlayer}
        element={
          <ProtectedRoute>
            <VideoPlayerPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
