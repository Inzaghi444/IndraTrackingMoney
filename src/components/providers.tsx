'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { Toaster } from 'sonner';

import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <ServiceWorkerRegister />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: 'rounded-lg border border-border shadow-[0_16px_40px_-24px_rgba(0,0,0,0.5)] !max-w-[calc(100vw-2rem)]',
          },
        }}
        mobileOffset={{ top: 16, left: 12, right: 12 }}
        richColors
        closeButton
      />
    </NextThemesProvider>
  );
}
