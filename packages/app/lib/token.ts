import { ethers } from 'ethers';
import { TOKEN_CONTRACT_ADDRESS, SEPOLIA_RPC_URL, ERC20_ABI } from '@/config/constants';

// Disable JSON-RPC batching (send one request per call). The default ethers
// provider batches concurrent calls into a single HTTP request, but the free
// tier of drpc.org rejects batches larger than 3 items with a 500 error.
// Our concurrent reads (balanceOf + decimals + symbol) plus the provider's
// internal network-detection call exceed that limit, so we disable batching
// to send each call as its own request.
const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL, undefined, {
  batchMaxCount: 1,
});

export async function getTokenBalance(walletAddress: string): Promise<string> {
  if (!TOKEN_CONTRACT_ADDRESS || TOKEN_CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    return '0';
  }

  const contract = new ethers.Contract(TOKEN_CONTRACT_ADDRESS, ERC20_ABI, provider);
  const [balance, decimals] = await Promise.all([
    contract.balanceOf(walletAddress) as Promise<bigint>,
    contract.decimals() as Promise<number>,
  ]);

  return ethers.formatUnits(balance, decimals);
}

export async function getTokenSymbol(): Promise<string> {
  if (!TOKEN_CONTRACT_ADDRESS || TOKEN_CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    return 'BNTKN';
  }

  const contract = new ethers.Contract(TOKEN_CONTRACT_ADDRESS, ERC20_ABI, provider);
  return contract.symbol() as Promise<string>;
}
