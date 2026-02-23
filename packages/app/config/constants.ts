export const TOKEN_CONTRACT_ADDRESS =
  process.env.EXPO_PUBLIC_TOKEN_CONTRACT_ADDRESS || '';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// Sepolia RPC — public endpoint; replace with Alchemy/Infura for production
export const SEPOLIA_RPC_URL =
  process.env.EXPO_PUBLIC_SEPOLIA_RPC_URL || 'https://sepolia.drpc.org';

// Minimal ERC-20 ABI for read-only calls
export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
];
