import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getStoredToken,
  storeToken,
  clearToken,
  isTokenExpired,
  getTokenAddress,
  fetchNonce,
  verifySignature,
  authFetch,
} from '../auth';

// Helper: build a fake JWT with the given payload
function fakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

beforeEach(() => {
  jest.clearAllMocks();
  (AsyncStorage.clear as jest.Mock)();
  (global.fetch as jest.Mock) = jest.fn();
});

// ---- Token storage ---------------------------------------------------------

describe('token storage', () => {
  it('getStoredToken returns null when nothing stored', async () => {
    expect(await getStoredToken()).toBeNull();
  });

  it('storeToken + getStoredToken round-trips', async () => {
    await storeToken('jwt-abc');
    expect(await getStoredToken()).toBe('jwt-abc');
  });

  it('clearToken removes the stored JWT', async () => {
    await storeToken('jwt-abc');
    await clearToken();
    expect(await getStoredToken()).toBeNull();
  });
});

// ---- JWT parsing -----------------------------------------------------------

describe('isTokenExpired', () => {
  it('returns false for a future exp', () => {
    const jwt = fakeJwt({ exp: Math.floor(Date.now() / 1000) + 3600 });
    expect(isTokenExpired(jwt)).toBe(false);
  });

  it('returns true for a past exp', () => {
    const jwt = fakeJwt({ exp: Math.floor(Date.now() / 1000) - 3600 });
    expect(isTokenExpired(jwt)).toBe(true);
  });

  it('returns true when exp is missing', () => {
    const jwt = fakeJwt({ sub: '0xabc' });
    expect(isTokenExpired(jwt)).toBe(true);
  });

  it('returns true for malformed token', () => {
    expect(isTokenExpired('not-a-jwt')).toBe(true);
  });
});

describe('getTokenAddress', () => {
  it('returns sub from valid JWT', () => {
    const jwt = fakeJwt({ sub: '0xabc123' });
    expect(getTokenAddress(jwt)).toBe('0xabc123');
  });

  it('returns null when sub is missing', () => {
    const jwt = fakeJwt({ exp: 9999 });
    expect(getTokenAddress(jwt)).toBeNull();
  });

  it('returns null for malformed token', () => {
    expect(getTokenAddress('garbage')).toBeNull();
  });
});

// ---- HTTP helpers ----------------------------------------------------------

describe('fetchNonce', () => {
  it('returns nonce + message on success', async () => {
    const body = { nonce: 'abc', message: 'Sign this' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(body),
    });

    const result = await fetchNonce('0xaddr');
    expect(result).toEqual(body);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/nonce'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('throws on error response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'bad request' }),
    });
    await expect(fetchNonce('0xaddr')).rejects.toThrow('bad request');
  });
});

describe('verifySignature', () => {
  it('returns JWT on success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: 'jwt-xyz' }),
    });

    const jwt = await verifySignature('0xaddr', 'sig', 'nonce');
    expect(jwt).toBe('jwt-xyz');
  });
});

describe('authFetch', () => {
  it('attaches Authorization header when token is stored', async () => {
    await storeToken('jwt-stored');
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({}),
    });

    await authFetch('/some-path');

    const [, opts] = (global.fetch as jest.Mock).mock.calls[0];
    expect(opts.headers.get('Authorization')).toBe('Bearer jwt-stored');
  });

  it('sends request without Authorization when no token stored', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({}),
    });

    await authFetch('/some-path');

    const [, opts] = (global.fetch as jest.Mock).mock.calls[0];
    expect(opts.headers.has('Authorization')).toBe(false);
  });
});
