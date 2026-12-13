'use client';

import React, { useState } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { store, persistor } from '@/redux/store';
import ThemeConfig from '@/theme/core';
import EmotionCacheProvider from './EmotionCacheProvider';

// ----------------------------------------------------------------------

export default function AppProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: false
          }
        }
      })
  );

  return (
    <EmotionCacheProvider options={{ key: 'css', prepend: true }}>
      <ReduxProvider store={store}>
        <PersistGate persistor={persistor} loading={null}>
          <QueryClientProvider client={queryClient}>
            <ThemeConfig>{children}</ThemeConfig>
          </QueryClientProvider>
        </PersistGate>
      </ReduxProvider>
    </EmotionCacheProvider>
  );
}
