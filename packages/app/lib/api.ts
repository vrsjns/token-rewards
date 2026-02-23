import { API_BASE_URL } from '@/config/constants';
import { authFetch } from './auth';
import { Bounty } from '@/types/bounty';

interface ServerBounty {
  id: string;
  title: string;
  description: string;
  reward: number;
  tokenSymbol: string;
  status: 'open' | 'in_progress' | 'completed';
}

function toBounty(sb: ServerBounty): Bounty {
  return { ...sb, reward: String(sb.reward) };
}

export async function fetchBounties(): Promise<Bounty[]> {
  const res = await fetch(`${API_BASE_URL}/bounties`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch bounties');
  }

  return (data as ServerBounty[]).map(toBounty);
}

export async function fetchBounty(id: string): Promise<Bounty> {
  const res = await fetch(`${API_BASE_URL}/bounties/${id}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch bounty');
  }

  return toBounty(data as ServerBounty);
}

interface MintResponse {
  txHash: string;
  to: string;
  amount: number;
  bountyId: string;
}

export async function fulfillBounty(bountyId: string): Promise<MintResponse> {
  const res = await authFetch('/mint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bountyId }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Minting failed');
  }

  return data as MintResponse;
}
