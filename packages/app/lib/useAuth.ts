import { useCallback, useEffect, useState } from 'react';
import { useAccount, useProvider } from '@reown/appkit-react-native';
import {
  getStoredToken,
  storeToken,
  clearToken,
  isTokenExpired,
  getTokenAddress,
  fetchNonce,
  verifySignature,
} from './auth';

export interface AuthState {
  isAuthenticated: boolean;
  isSigningIn: boolean;
  signInError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAuthHook(): AuthState {
  const { address } = useAccount();
  const { provider } = useProvider();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Check for existing valid JWT on mount / when address changes
  useEffect(() => {
    let cancelled = false;

    async function check() {
      const token = await getStoredToken();
      if (cancelled) return;

      if (token && !isTokenExpired(token)) {
        const tokenAddr = getTokenAddress(token);
        if (tokenAddr && address && tokenAddr === address.toLowerCase()) {
          setIsAuthenticated(true);
          return;
        }
      }
      setIsAuthenticated(false);
    }

    check();
    return () => { cancelled = true; };
  }, [address]);

  const signIn = useCallback(async () => {
    if (!address || !provider) return;

    setIsSigningIn(true);
    setSignInError(null);
    try {
      const { nonce, message } = await fetchNonce(address);
      const signature = await provider.request<string>({
        method: 'personal_sign',
        params: [message, address],
      });
      const jwt = await verifySignature(address, signature, nonce);
      await storeToken(jwt);
      setIsAuthenticated(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed';
      setSignInError(msg);
    } finally {
      setIsSigningIn(false);
    }
  }, [address, provider]);

  const signOut = useCallback(async () => {
    await clearToken();
    setIsAuthenticated(false);
    setSignInError(null);
  }, []);

  return { isAuthenticated, isSigningIn, signInError, signIn, signOut };
}
