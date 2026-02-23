import { getTokenBalance, getTokenSymbol } from '../token';

// Mock ethers — we need to intercept the Contract constructor
jest.mock('ethers', () => {
  const mockContract = jest.fn();
  const mockProvider = jest.fn();

  return {
    ethers: {
      JsonRpcProvider: mockProvider,
      Contract: mockContract,
      formatUnits: jest.fn(
        (value: bigint, decimals: number) =>
          (Number(value) / 10 ** decimals).toString(),
      ),
    },
  };
});

// Mock constants to provide a non-empty contract address
jest.mock('@/config/constants', () => ({
  TOKEN_CONTRACT_ADDRESS: '0x1234567890abcdef1234567890abcdef12345678',
  SEPOLIA_RPC_URL: 'https://sepolia.mock.rpc',
  ERC20_ABI: ['function balanceOf(address) view returns (uint256)'],
}));

import { ethers } from 'ethers';

const MockContract = ethers.Contract as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('getTokenBalance', () => {
  it('returns formatted balance via ethers mock', async () => {
    MockContract.mockImplementation(() => ({
      balanceOf: jest.fn().mockResolvedValue(BigInt(5000000)),
      decimals: jest.fn().mockResolvedValue(6),
    }));

    const balance = await getTokenBalance('0xUserAddress');

    expect(balance).toBe('5');
    expect(ethers.formatUnits).toHaveBeenCalledWith(BigInt(5000000), 6);
  });
});

describe('getTokenSymbol', () => {
  it('returns contract symbol', async () => {
    MockContract.mockImplementation(() => ({
      symbol: jest.fn().mockResolvedValue('BNTKN'),
    }));

    const symbol = await getTokenSymbol();
    expect(symbol).toBe('BNTKN');
  });
});
