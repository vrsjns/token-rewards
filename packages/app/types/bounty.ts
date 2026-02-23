export interface Bounty {
  id: string;
  title: string;
  description: string;
  reward: string;
  tokenSymbol: string;
  status: 'open' | 'in_progress' | 'completed';
}
