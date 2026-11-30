import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@ant-design/v5-patch-for-react-19';
import './index.css';

import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { queryClient } from './config/QueryClientConfig';
import { APP_ANTD_THEME } from './common/antdTheme';
import ErrorBoundary from './components/error-boundary';
import { safeSessionStorage } from './lib/safeStorage';

const Devtools = import.meta.env.DEV
  ? lazy(() => import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })))
  : null;

const PRELOAD_RELOAD_KEY = 'faq:preload-reload-at';
const PRELOAD_RELOAD_WINDOW_MS = 10 * 1000;

// A new deploy replaces the hashed chunks; a tab still running the old index.html would fail
// to import a missing chunk and blank the admin app. Reload once to pick up the new HTML, and
// skip a second reload inside the window so a broken deploy cannot loop.
window.addEventListener('vite:preloadError', (event) => {
  const lastAttempt = Number(safeSessionStorage.getItem(PRELOAD_RELOAD_KEY) ?? 0);
  if (Date.now() - lastAttempt < PRELOAD_RELOAD_WINDOW_MS) return;
  event.preventDefault();
  safeSessionStorage.setItem(PRELOAD_RELOAD_KEY, String(Date.now()));
  window.location.reload();
});

// The Haravan admin iframe opens the app at /install/login?shop=...&orgid=..., and that page
// redirects into the app, dropping the query. The App Bridge SDK needs the shop after landing,
// so the parameters are captured here before any route logic runs.
{
  const params = new URLSearchParams(window.location.search);
  const shop = params.get('shop');
  const orgid = params.get('orgid');
  if (shop) safeSessionStorage.setItem('hrv_shop', shop);
  if (orgid) safeSessionStorage.setItem('hrv_orgid', orgid);
}

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <ConfigProvider theme={APP_ANTD_THEME} locale={viVN}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </ConfigProvider>
    {Devtools ? (
      <Suspense fallback={null}>
        <Devtools initialIsOpen={false} />
      </Suspense>
    ) : null}
  </QueryClientProvider>
);
