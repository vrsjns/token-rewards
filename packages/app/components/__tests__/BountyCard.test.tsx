import React from 'react';
import { renderWithTheme } from '@/__tests__/helpers/render';
import { BountyCard } from '../BountyCard';
import { Bounty } from '@/types/bounty';

const baseBounty: Bounty = {
  id: '1',
  title: 'Fix login bug',
  description: 'The login form does not validate email format properly before submission',
  reward: '500',
  tokenSymbol: 'TKN',
  status: 'open',
};

describe('BountyCard', () => {
  it('renders title, reward+symbol, and status badge', async () => {
    const { findByText } = renderWithTheme(<BountyCard bounty={baseBounty} />);

    expect(await findByText('Fix login bug')).toBeTruthy();
    expect(await findByText('500 TKN')).toBeTruthy();
    expect(await findByText('open')).toBeTruthy();
  });

  it('displays in_progress status as "in progress"', async () => {
    const bounty: Bounty = { ...baseBounty, status: 'in_progress' };
    const { findByText } = renderWithTheme(<BountyCard bounty={bounty} />);

    expect(await findByText('in progress')).toBeTruthy();
  });

  it('truncates description to 2 lines', async () => {
    const { findByText } = renderWithTheme(<BountyCard bounty={baseBounty} />);
    const desc = await findByText(baseBounty.description);
    expect(desc.props.numberOfLines).toBe(2);
  });
});
