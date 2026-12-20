import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { ToastProvider } from './contexts/ToastContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AppLayout } from './layouts/AppLayout.tsx';
import { NativeBackButtonHandler } from './lib/native.ts';

// Retry failed dynamic imports cleanly so brief network/server restarts never crash route navigation.
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 2,
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

const AuthPage = lazyWithRetry(() => import('./pages/AuthPage.tsx'));
const OnboardingPage = lazyWithRetry(() => import('./pages/OnboardingPage.tsx'));
const TodayPage = lazyWithRetry(() => import('./pages/TodayPage.tsx'));
const ScanPage = lazyWithRetry(() => import('./pages/ScanPage.tsx'));
const LogPage = lazyWithRetry(() => import('./pages/LogPage.tsx'));
const ProductsPage = lazyWithRetry(() => import('./pages/ProductsPage.tsx'));
const ProductDetailPage = lazyWithRetry(() => import('./pages/ProductDetailPage.tsx'));
const HistoryPage = lazyWithRetry(() => import('./pages/HistoryPage.tsx'));
const ProgressPage = lazyWithRetry(() => import('./pages/ProgressPage.tsx'));
const ProfilePage = lazyWithRetry(() => import('./pages/ProfilePage.tsx'));
const MePage = lazyWithRetry(() => import('./pages/MePage.tsx'));

function FullScreenSpinner() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-bg">
      <Loader2 className="h-6 w-6 animate-spin text-accent-lime" />
    </div>
  );
}

function ProtectedRoute({ children, allowIncompleteOnboarding = false }: { children: React.ReactNode; allowIncompleteOnboarding?: boolean }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!allowIncompleteOnboarding && profile && !profile.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <NativeBackButtonHandler />
            <Suspense fallback={<FullScreenSpinner />}>
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route
                  path="/onboarding"
                  element={
                    <ProtectedRoute allowIncompleteOnboarding>
                      <OnboardingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<TodayPage />} />
                  <Route path="/scan" element={<ScanPage />} />
                  <Route path="/log" element={<LogPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/progress" element={<ProgressPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/me" element={<MePage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
