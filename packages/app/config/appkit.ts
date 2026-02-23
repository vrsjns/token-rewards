import '@walletconnect/react-native-compat';

import { createAppKit, type AppKitNetwork, type Storage } from '@reown/appkit-react-native';
import { EthersAdapter } from '@reown/appkit-ethers-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Clear stale WalletConnect session data from AsyncStorage.
 * Old sessions cause "No matching key. session topic doesn't exist" errors
 * when the sign-client tries to validate them against the relay on startup.
 */
export async function clearStaleWalletConnectSessions(): Promise<void> {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const wcKeys = (allKeys as string[]).filter(
      (k) => k.startsWith('wc@') || k.startsWith('@walletconnect'),
    );
    if (wcKeys.length > 0) {
      await AsyncStorage.multiRemove(wcKeys);
    }
  } catch (err) {
    console.warn('Failed to clear WC sessions:', err);
  }
}

const storage: Storage = {
  async getItem(key: string) {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : undefined;
  },
  async setItem(key: string, value: unknown) {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async removeItem(key: string) {
    await AsyncStorage.removeItem(key);
  },
  async getKeys() {
    return AsyncStorage.getAllKeys() as Promise<string[]>;
  },
  async getEntries() {
    const keys = await AsyncStorage.getAllKeys();
    const pairs = await AsyncStorage.multiGet(keys as string[]);
    return pairs.map(([k, v]) => [k, v ? JSON.parse(v) : undefined]);
  },
};

export const sepolia: AppKitNetwork = {
  id: 11155111,
  name: 'Sepolia',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://sepolia.drpc.org'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Etherscan',
      url: 'https://sepolia.etherscan.io',
    },
  },
  chainNamespace: 'eip155',
  caipNetworkId: 'eip155:11155111',
  testnet: true,
};

const projectId = process.env.EXPO_PUBLIC_WALLETCONNECT_PROJECT_ID ?? '';

if (!projectId) {
  console.warn(
    'Missing EXPO_PUBLIC_WALLETCONNECT_PROJECT_ID. ' +
      'Get one at https://cloud.reown.com and add it to .env'
  );
}

export const appKit =
  typeof window !== 'undefined'
    ? createAppKit({
        projectId,
        metadata: {
          name: 'Token Rewards',
          description: 'Browse bounties and earn ERC-20 token rewards',
          url: 'https://tokenrewards.example.com',
          icons: ['https://tokenrewards.example.com/icon.png'],
        },
        adapters: [new EthersAdapter()],
        networks: [sepolia],
        storage,
      })
    : undefined;
