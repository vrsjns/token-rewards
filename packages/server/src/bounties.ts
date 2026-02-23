export interface Bounty {
  id: string;
  title: string;
  description: string;
  reward: number;
  tokenSymbol: string;
  status: 'open' | 'in_progress' | 'completed';
}

const BOUNTIES: Bounty[] = [
  {
    id: '1',
    title: 'Write a blog post about DeFi',
    description:
      'Write a 1000-word blog post explaining decentralized finance to beginners. ' +
      'Must cover lending, DEXs, and yield farming.',
    reward: 50,
    tokenSymbol: 'BNTKN',
    status: 'open',
  },
  {
    id: '2',
    title: 'Create social media graphics',
    description:
      'Design 5 social media graphics (1080x1080) for promoting our token launch. ' +
      'Must follow brand guidelines provided in the brief.',
    reward: 100,
    tokenSymbol: 'BNTKN',
    status: 'open',
  },
  {
    id: '3',
    title: 'Report a smart contract bug',
    description:
      'Review our ERC-20 token contract on Sepolia and report any vulnerabilities. ' +
      'Must include a proof-of-concept and suggested fix.',
    reward: 200,
    tokenSymbol: 'BNTKN',
    status: 'open',
  },
  {
    id: '4',
    title: 'Translate whitepaper to Spanish',
    description:
      'Translate the project whitepaper (10 pages) from English to Spanish. ' +
      'Native-level fluency required.',
    reward: 75,
    tokenSymbol: 'BNTKN',
    status: 'in_progress',
  },
  {
    id: '5',
    title: 'Build a Telegram bot',
    description:
      'Create a Telegram bot that notifies users of new bounties and tracks their rewards balance.',
    reward: 150,
    tokenSymbol: 'BNTKN',
    status: 'completed',
  },
];

// In-memory claim tracking: "bountyId:address" → true
const claims = new Set<string>();

function claimKey(bountyId: string, address: string): string {
  return `${bountyId}:${address.toLowerCase()}`;
}

export function getAllBounties(): Bounty[] {
  return BOUNTIES;
}

export function getBounty(id: string): Bounty | undefined {
  return BOUNTIES.find((b) => b.id === id);
}

export function isClaimed(bountyId: string, address: string): boolean {
  return claims.has(claimKey(bountyId, address));
}

export function markClaimed(bountyId: string, address: string): void {
  claims.add(claimKey(bountyId, address));
  const bounty = BOUNTIES.find((b) => b.id === bountyId);
  if (bounty) bounty.status = 'completed';
}
