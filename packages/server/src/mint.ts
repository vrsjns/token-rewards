import { ethers } from 'ethers';

const RPC_URL = process.env.SEPOLIA_RPC_URL ?? 'https://sepolia.drpc.org';
const OWNER_KEY = process.env.OWNER_PRIVATE_KEY ?? '';
const CONTRACT_ADDRESS = process.env.TOKEN_CONTRACT_ADDRESS ?? '';

if (!OWNER_KEY) {
  throw new Error('OWNER_PRIVATE_KEY is not set');
}
if (!CONTRACT_ADDRESS) {
  throw new Error('TOKEN_CONTRACT_ADDRESS is not set');
}

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(OWNER_KEY, provider);

const abi = ['function mint(address to, uint256 amount) external'];
const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);

export async function mint(to: string, amount: number): Promise<string> {
  const value = ethers.parseEther(String(amount));
  const tx = await contract.mint(to, value);
  const receipt = await tx.wait();
  console.log(`Minted ${amount} BNTKN to ${to} — tx: ${receipt.hash}`);
  return receipt.hash;
}
