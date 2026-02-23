# Token Rewards

A mobile application where users connect an Ethereum wallet, browse bounties, and earn ERC-20 token rewards. Built as a monorepo with Expo (mobile app), Hardhat (smart contracts), and Express (backend server), targeting the Sepolia testnet.

## Prerequisites

- **Node.js** >= 20
- **Expo Go** app on your phone, or **Android Studio** / **Xcode** for an emulator
- A free **WalletConnect Project ID** from [cloud.reown.com](https://cloud.reown.com)

## Getting Started

```bash
# Install all workspace dependencies
npm install

# Set up environment variables
cp packages/app/.env.example packages/app/.env
cp packages/contracts/.env.example packages/contracts/.env
cp packages/server/.env.example packages/server/.env
# Edit each .env with your keys

# Run the mobile app (requires Android Studio / emulator or Xcode)
npm -w @token-rewards/app run start

# Compile smart contracts
npm -w @token-rewards/contracts run compile

# Run the backend server
npm -w @token-rewards/server run dev
```

## Monorepo Structure

This project uses **npm workspaces** with three packages:

```
token-rewards/
├── packages/
│   ├── app/              # Expo + React Native mobile app
│   ├── contracts/        # Hardhat + Solidity smart contracts
│   └── server/           # Express backend (minting endpoint)
├── package.json          # Workspace root
├── CLAUDE.md
└── README.md
```

### Tech Stack

| Package | Technology |
|---|---|
| `@token-rewards/app` | Expo SDK 54, React Native 0.81, Expo Router 6, Reown AppKit 2.x, ethers.js v6 |
| `@token-rewards/contracts` | Hardhat, Solidity 0.8.27, OpenZeppelin 5.x |
| `@token-rewards/server` | Express 5, ethers.js v6, tsx |

All packages use TypeScript in strict mode.

### Workspace Commands

```bash
# Mobile app
npm -w @token-rewards/app run start            # Expo dev server
npm -w @token-rewards/app run android          # Run on Android
npm -w @token-rewards/app run ios              # Run on iOS

# Smart contracts
npm -w @token-rewards/contracts run compile    # Compile Solidity
npm -w @token-rewards/contracts run test       # Run contract tests
npm -w @token-rewards/contracts run deploy:sepolia  # Deploy to Sepolia

# Backend server
npm -w @token-rewards/server run dev           # Dev server (tsx watch)
npm -w @token-rewards/server run build         # Build for production
npm -w @token-rewards/server run start         # Run production build
```

## Mobile App (`packages/app/`)

### Project Structure

```
app/                      # Screens (Expo Router file-based routing)
├── _layout.tsx           # Root layout — AppKitProvider, theme, navigation stack
├── login.tsx             # Wallet connect screen
├── +not-found.tsx        # 404 fallback
├── (tabs)/               # Tab navigator (auth-gated)
│   ├── _layout.tsx       # Tab bar config, redirects to /login if disconnected
│   ├── index.tsx         # Bounties list
│   └── profile.tsx       # Wallet info, token balance, disconnect
└── bounty/
    └── [id].tsx          # Bounty detail screen
components/
├── BountyCard.tsx        # Bounty list item
├── TokenBalance.tsx      # Token balance with auto-refresh
├── Themed.tsx            # Theme-aware Text/View wrappers
└── useColorScheme.ts     # Re-exports useColorScheme from React Native
config/
├── appkit.ts             # AppKit singleton init, Sepolia network, storage adapter
└── constants.ts          # Contract address, API base URL, RPC URL, ERC-20 ABI
constants/
├── Bounties.ts           # Mock bounty data
└── Colors.ts             # Theme colors
lib/
├── api.ts                # fulfillBounty() — calls server /mint endpoint
└── token.ts              # getTokenBalance(), getTokenSymbol() via JsonRpcProvider
types/
└── bounty.ts             # Bounty interface
```

### Navigation Flow

```
login.tsx ──(connect wallet)──> (tabs)/
                                  ├── index.tsx (Bounties)
                                  └── profile.tsx (Profile)

(tabs)/index.tsx ──(tap bounty)──> bounty/[id].tsx
```

- **Login** is the initial route. Once a wallet is connected, the user is redirected to the tab navigator.
- **Tabs** are auth-gated — if the wallet disconnects, the user is sent back to login.
- **Bounty detail** is a stack screen pushed on top of the tabs. Tapping "Fulfill Bounty" calls the server's `/mint` endpoint (via `lib/api.ts`) and mints tokens to the connected wallet.

### Wallet Integration

Wallet connection is handled by [Reown AppKit](https://docs.reown.com/) (formerly WalletConnect Web3Modal). Key points:

- `config/appkit.ts` creates a singleton AppKit instance with the Ethers adapter
- `@walletconnect/react-native-compat` is imported first (provides crypto polyfills)
- The `<AppKit />` modal component is rendered in the root layout alongside the navigation stack
- `useAppKit()` gives `open()` / `disconnect()`, `useAccount()` gives `address` / `isConnected`

### Token Balance

Token balance reads use a separate `ethers.JsonRpcProvider` (not the wallet provider) for simplicity. This is done in `lib/token.ts` and displayed via the `TokenBalance` component, which polls every 30 seconds.

To connect to a deployed contract, set `EXPO_PUBLIC_TOKEN_CONTRACT_ADDRESS` in `packages/app/.env`.

## Smart Contracts (`packages/contracts/`)

Hardhat project with the **BountyRewards** ERC-20 contract (`BNTKN`), built on OpenZeppelin's `ERC20` + `Ownable`. Only the contract owner can mint.

```
contracts/BountyRewards.sol   # ERC-20 with owner-only mint()
scripts/deploy.ts             # Hardhat deploy script
test/BountyRewards.test.ts    # Unit tests (name, symbol, mint, access control)
```

After deploying, paste the contract address into `packages/app/.env` (`EXPO_PUBLIC_TOKEN_CONTRACT_ADDRESS`) and `packages/server/.env` (`TOKEN_CONTRACT_ADDRESS`).

## Backend Server (`packages/server/`)

Express server that holds the contract owner key and mints tokens when a user fulfills a bounty.

### Routes

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/mint` | Mint tokens — expects `{ to, bountyId, amount }` |

The minting logic lives in `src/mint.ts`: it connects to Sepolia via `ethers.JsonRpcProvider`, signs with the owner wallet, and calls `mint(address, amount)` on the contract.

## What's Not Built Yet

- **Account Abstraction (ERC-4337)** — so users don't need SepoliaETH for gas.
- **Etherscan contract verification** — the deployed contract should be verified on Sepolia Etherscan.
