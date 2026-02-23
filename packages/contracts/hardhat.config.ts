import 'dotenv/config';
import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';

const DEFAULT_SEPOLIA_RPC_URL = 'https://sepolia.drpc.org';
const SOLIDITY_COMPILER_VERSION = '0.8.27';

const config: HardhatUserConfig = {
  // Specifies the Solidity compiler version to use
  // Must match the pragma version in your smart contracts
  solidity: SOLIDITY_COMPILER_VERSION,

  // Defines blockchain networks you can deploy to or interact with
  networks: {
    // Network name: 'sepolia' (Ethereum testnet)
    sepolia: {
      // RPC endpoint URL to connect to the Sepolia network
      // Uses environment variable or falls back to default public RPC
      url: process.env.SEPOLIA_RPC_URL ?? DEFAULT_SEPOLIA_RPC_URL,

      // Array of private keys for accounts that can sign transactions
      // If DEPLOYER_PRIVATE_KEY exists in .env, use it
      // Otherwise, use empty array (no accounts configured)
      accounts: process.env.DEPLOYER_PRIVATE_KEY
        ? [process.env.DEPLOYER_PRIVATE_KEY]
        : [],
    },
  },
};

export default config;
