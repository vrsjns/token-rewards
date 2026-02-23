import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/config/constants';

const JWT_KEY = 'token-rewards:jwt';

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(JWT_KEY);
}

export async function storeToken(jwt: string): Promise<void> {
  await AsyncStorage.setItem(JWT_KEY, jwt);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(JWT_KEY);
}

export function isTokenExpired(jwt: string): boolean {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    if (!payload.exp) return true;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export function getTokenAddress(jwt: string): string | null {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export async function fetchNonce(address: string): Promise<{ nonce: string; message: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/nonce`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to get nonce');
  return data as { nonce: string; message: string };
}

export async function verifySignature(
  address: string,
  signature: string,
  nonce: string,
): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/auth/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, signature, nonce }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Verification failed');
  return (data as { token: string }).token;
}

export async function authFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = await getStoredToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(`${API_BASE_URL}${path}`, { ...options, headers });
}
