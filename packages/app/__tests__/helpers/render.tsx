import React from 'react';
import { render, type RenderOptions } from '@testing-library/react-native';
import { ThemeContextProvider } from '@/config/ThemeContext';
import { AuthProvider } from '@/config/AuthContext';

function ThemeWrapper({ children }: { children: React.ReactNode }) {
  return <ThemeContextProvider>{children}</ThemeContextProvider>;
}

function AllProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContextProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeContextProvider>
  );
}

export function renderWithTheme(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: ThemeWrapper, ...options });
}

export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: AllProviders, ...options });
}
