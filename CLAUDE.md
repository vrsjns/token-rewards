# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A mobile application for Ethereum users to browse and fulfill Bounties and receive ERC20 token rewards from a smart contract. Users log in with a wallet, view available bounties, and upon completing a bounty, receive tokens minted by a server-side process.

## Monorepo Structure

```
token-rewards/
├── packages/
│   ├── app/          — Expo + React Native mobile app
│   ├── contracts/    — Hardhat + Solidity smart contracts
│   └── server/       — Express backend (minting endpoint)
├── package.json      — npm workspaces root
└── CLAUDE.md
```

Uses **npm workspaces** (`packages/*`). Each package has its own dependencies and scripts.

## Tech Stack

- **Mobile app** (`packages/app`): Expo SDK 54, React Native 0.81, Expo Router 6, Reown AppKit 2.x, ethers.js v6
- **Contracts** (`packages/contracts`): Hardhat, OpenZeppelin 5.x, Solidity 0.8.27
- **Server** (`packages/server`): Express 5, ethers.js v6, tsx for dev
- **Blockchain**: Ethereum Sepolia testnet

## Common Commands

```bash
# Install all workspace dependencies
npm install            # from repo root

# Mobile app
npm -w @token-rewards/app run start

# Contracts
npm -w @token-rewards/contracts run compile
npm -w @token-rewards/contracts run test

# Server
npm -w @token-rewards/server run dev
```

## Commit Convention

This project uses **Conventional Commits**. All commit messages must follow this format:

```
<type>(<scope>): <description>

[optional body]
```

Common types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `build`
Common scopes: `app`, `contracts`, `server`, `deps`

Examples:
```
feat(app): add bounty detail screen
fix(server): handle missing wallet address in mint endpoint
chore(deps): update ethers to v6.16
docs: update README with deployment steps
```

## Key Design Decisions

- The ERC20 contract uses OpenZeppelin's Mintable preset
- Token distribution is server-side minting: the backend holds the owner key and calls `mint(address, amount)`
- Account Abstraction (ERC-4337) should be considered so users don't need to hold SepoliaETH for gas
- Contract should be verified on Sepolia Etherscan after deployment
