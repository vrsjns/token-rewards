import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeContextProvider } from '@/config/ThemeContext';
import * as api from '@/lib/api';
import { Bounty } from '@/types/bounty';

jest.mock('@/lib/api');

const mockFetchBounties = api.fetchBounties as jest.Mock;

// Must import after mocking
import BountiesScreen from '../index';

function renderScreen() {
  return render(
    <ThemeContextProvider>
      <BountiesScreen />
    </ThemeContextProvider>,
  );
}

const bounties: Bounty[] = [
  {
    id: '1',
    title: 'Fix bug',
    description: 'Fix the login bug',
    reward: '100',
    tokenSymbol: 'TKN',
    status: 'open',
  },
  {
    id: '2',
    title: 'Add feature',
    description: 'Add dark mode',
    reward: '250',
    tokenSymbol: 'TKN',
    status: 'in_progress',
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('BountiesScreen', () => {
  it('renders bounty cards after fetch', async () => {
    mockFetchBounties.mockResolvedValue(bounties);

    const { findByText } = renderScreen();

    expect(await findByText('Fix bug')).toBeTruthy();
    expect(await findByText('Add feature')).toBeTruthy();
  });

  it('shows error state on failure', async () => {
    mockFetchBounties.mockRejectedValue(new Error('Network error'));

    const { findByText } = renderScreen();

    expect(await findByText('Network error')).toBeTruthy();
  });

  it('shows "No bounties available" when empty', async () => {
    mockFetchBounties.mockResolvedValue([]);

    const { findByText } = renderScreen();

    expect(await findByText('No bounties available')).toBeTruthy();
  });
});
