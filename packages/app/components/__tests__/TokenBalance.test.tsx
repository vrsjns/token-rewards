import React from 'react';
import { renderWithTheme } from '@/__tests__/helpers/render';
import { waitFor } from '@testing-library/react-native';
import { TokenBalance } from '../TokenBalance';
import * as tokenLib from '@/lib/token';

jest.mock('@/lib/token');

const mockGetTokenBalance = tokenLib.getTokenBalance as jest.Mock;
const mockGetTokenSymbol = tokenLib.getTokenSymbol as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TokenBalance', () => {
  it('shows loading indicator initially', async () => {
    // Never resolve — keep in loading state
    mockGetTokenBalance.mockReturnValue(new Promise(() => {}));
    mockGetTokenSymbol.mockReturnValue(new Promise(() => {}));

    const { queryByText } = renderWithTheme(
      <TokenBalance address="0xUser" />,
    );

    // While loading, balance text should not be shown
    await waitFor(() => {
      expect(queryByText('Token Balance')).toBeNull();
    });
  });

  it('displays balance and symbol after load', async () => {
    mockGetTokenBalance.mockResolvedValue('42.5');
    mockGetTokenSymbol.mockResolvedValue('TKN');

    const { findByText } = renderWithTheme(
      <TokenBalance address="0xUser" />,
    );

    expect(await findByText('42.5 TKN')).toBeTruthy();
  });

  it('shows "--" on fetch error', async () => {
    mockGetTokenBalance.mockRejectedValue(new Error('RPC error'));
    mockGetTokenSymbol.mockRejectedValue(new Error('RPC error'));

    const { findByText } = renderWithTheme(
      <TokenBalance address="0xUser" />,
    );

    expect(await findByText(/--/)).toBeTruthy();
  });
});
