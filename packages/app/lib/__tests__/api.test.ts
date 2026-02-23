import { fetchBounties, fetchBounty, fulfillBounty } from '../api';

beforeEach(() => {
  jest.clearAllMocks();
  (global.fetch as jest.Mock) = jest.fn();
});

const serverBounties = [
  {
    id: '1',
    title: 'Fix bug',
    description: 'Fix the login bug',
    reward: 100,
    tokenSymbol: 'TKN',
    status: 'open' as const,
  },
  {
    id: '2',
    title: 'Add feature',
    description: 'Add dark mode',
    reward: 250,
    tokenSymbol: 'TKN',
    status: 'in_progress' as const,
  },
];

describe('fetchBounties', () => {
  it('maps ServerBounty.reward (number) to Bounty.reward (string)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(serverBounties),
    });

    const bounties = await fetchBounties();

    expect(bounties).toHaveLength(2);
    expect(bounties[0].reward).toBe('100');
    expect(bounties[1].reward).toBe('250');
    expect(typeof bounties[0].reward).toBe('string');
  });

  it('throws on error response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'Server error' }),
    });

    await expect(fetchBounties()).rejects.toThrow('Server error');
  });
});

describe('fetchBounty', () => {
  it('maps a single ServerBounty to Bounty', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(serverBounties[0]),
    });

    const bounty = await fetchBounty('1');
    expect(bounty.reward).toBe('100');
    expect(bounty.title).toBe('Fix bug');
  });
});

describe('fulfillBounty', () => {
  it('uses authFetch with POST to /mint', async () => {
    // fulfillBounty uses authFetch which calls fetch internally
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          txHash: '0xabc',
          to: '0xuser',
          amount: 100,
          bountyId: '1',
        }),
    });

    const result = await fulfillBounty('1');

    expect(result.txHash).toBe('0xabc');
    expect(result.bountyId).toBe('1');

    const [url, opts] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain('/mint');
    expect(opts.method).toBe('POST');
  });
});
