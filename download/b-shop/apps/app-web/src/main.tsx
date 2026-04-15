import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { store, persistor } from './app/store.js';
import { router } from './app/router.js';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, Toaster } from '@b-shop/shared-ui';
import { Spinner } from '@b-shop/shared-ui';
import './styles/main.scss';

// ============================================================
// App Entry Point
// ============================================================

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={<div className="flex-center" style={{ minHeight: '100vh' }}><Spinner size="lg" /></div>} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider defaultTheme="light" defaultDirection="ltr">
            <RouterProvider router={router} />
            <Toaster position="bottom-right" />
          </ThemeProvider>
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
