import { lazy, Suspense, useEffect, useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { useTheme } from './hooks/useTheme';
import { preloadAnalyzeRoute } from './utils/preload';

const HomePage = lazy(() => import('./pages/HomePage'));
const AnalyzePage = lazy(() => import('./pages/AnalyzePage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));

function PageLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8"
    >
      <div className="gpu-glass-card rounded-2xl p-4 text-sm font-medium text-slate-700 sm:p-6 dark:text-slate-200">
        Loading workspace...
      </div>
    </div>
  );
}

/**
 * Root application component configuring plain dark/light page backdrop,
 * code-split routing, idle preloading, theme state, and notifications.
 */
export default function App() {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => preloadAnalyzeRoute(), {
        timeout: 2500,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => preloadAnalyzeRoute(), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const toastOptions = useMemo(
    () => ({
      duration: 3500,
      style: isDark
        ? {
            background: 'rgba(15, 23, 42, 0.96)',
            color: '#f8fafc',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            padding: '16px 20px',
            borderRadius: '14px',
            fontSize: '0.875rem',
          }
        : {
            background: 'rgba(255, 255, 255, 0.98)',
            color: '#0f172a',
            border: '1px solid rgba(15, 23, 42, 0.12)',
            boxShadow: '0 4px 16px -4px rgba(15, 40, 60, 0.16)',
            padding: '16px 20px',
            borderRadius: '14px',
            fontSize: '0.875rem',
          },
    }),
    [isDark]
  );

  return (
    <BrowserRouter>
      <div className="relative min-h-screen bg-[linear-gradient(180deg,#e4f1f5_0%,#eef6f9_55%,#e2edf3_100%)] text-slate-900 dark:bg-[linear-gradient(180deg,#06131d_0%,#091926_55%,#050d16_100%)] dark:text-slate-100">
        <div className="relative z-10 flex min-h-screen flex-col bg-transparent">
          <Navbar isDark={isDark} onToggleTheme={toggleTheme} />

          <div className="flex-1 bg-transparent pt-24">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage isDark={isDark} />} />
                <Route
                  path="/analyze"
                  element={<AnalyzePage isDark={isDark} />}
                />
                <Route
                  path="/history"
                  element={<HistoryPage isDark={isDark} />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>

          <Footer />
        </div>

        <Toaster
          position="bottom-right"
          containerStyle={{ top: 16, right: 16, bottom: 16, left: 16 }}
          gutter={16}
          toastOptions={toastOptions}
        />
      </div>
    </BrowserRouter>
  );
}
