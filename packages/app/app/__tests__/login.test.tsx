import React from 'react';
import { render } from '@testing-library/react-native';
import { useAppKit, useAccount } from '@reown/appkit-react-native';
import { ThemeContextProvider } from '@/config/ThemeContext';

// Mock AuthContext so we don't depend on the real useAuthHook
jest.mock('@/config/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: jest.fn(() => ({
    isAuthenticated: false,
    isSigningIn: false,
    signInError: null,
    signIn: jest.fn(),
    signOut: jest.fn(),
  })),
}));

import { useAuth } from '@/config/AuthContext';
import LoginScreen from '../login';

const mockUseAccount = useAccount as jest.Mock;
const mockUseAppKit = useAppKit as jest.Mock;
const mockUseAuth = useAuth as jest.Mock;

function renderLogin() {
  return render(
    <ThemeContextProvider>
      <LoginScreen />
    </ThemeContextProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockUseAccount.mockReturnValue({ isConnected: false, address: undefined });
  mockUseAppKit.mockReturnValue({ open: jest.fn() });
  mockUseAuth.mockReturnValue({
    isAuthenticated: false,
    isSigningIn: false,
    signInError: null,
    signIn: jest.fn(),
    signOut: jest.fn(),
  });
});

describe('LoginScreen', () => {
  it('shows "Connect Wallet" and "Token Rewards" when not connected', async () => {
    const { findByText } = renderLogin();

    expect(await findByText('Token Rewards')).toBeTruthy();
    expect(await findByText('Connect Wallet')).toBeTruthy();
  });

  it('shows signing message when connected + signing', async () => {
    mockUseAccount.mockReturnValue({ isConnected: true, address: '0x123' });
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isSigningIn: true,
      signInError: null,
      signIn: jest.fn(),
      signOut: jest.fn(),
    });

    const { findByText } = renderLogin();

    expect(await findByText(/please approve in your wallet/i)).toBeTruthy();
  });

  it('shows error text and "Retry Sign In" when connected + error', async () => {
    mockUseAccount.mockReturnValue({ isConnected: true, address: '0x123' });
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isSigningIn: false,
      signInError: 'User rejected',
      signIn: jest.fn(),
      signOut: jest.fn(),
    });

    const { findByText } = renderLogin();

    expect(await findByText('User rejected')).toBeTruthy();
    expect(await findByText('Retry Sign In')).toBeTruthy();
  });

  it('shows "Sign In" when connected but not authenticated', async () => {
    mockUseAccount.mockReturnValue({ isConnected: true, address: '0x123' });
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      isSigningIn: false,
      signInError: null,
      signIn: jest.fn(),
      signOut: jest.fn(),
    });

    const { findByText } = renderLogin();

    expect(await findByText('Sign In')).toBeTruthy();
  });
});
