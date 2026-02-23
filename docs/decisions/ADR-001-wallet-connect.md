# Wallet Login Options for React Native / Expo

## Why Expo Go doesn't work

All wallet SDKs that support connecting **external wallets** (MetaMask, Rainbow,
etc.) require native modules for WalletConnect deep-linking. Expo Go ships a
fixed set of native modules and cannot include them.

**Bottom line:** External wallet login always requires development builds
(`npx expo run:ios` / `run:android`). No SDK avoids this.

## Alternatives Evaluated

| SDK | External wallets | Embedded wallets | Expo Go | Dev builds |
|---|---|---|---|---|
| **Reown AppKit** (current) | Yes | No | No | Required |
| **Thirdweb** | Yes | Yes (email/social) | No | Required |
| **Privy** | Yes | Yes (email/social) | No | Required |
| **Web3Auth** | Limited | Yes (social) | No | Required |
| **Magic Link** | No | Yes (email/SMS) | Yes | Not needed |
| **Dynamic** | Yes | Yes | No | Required |

Only **Magic Link** works with Expo Go, but it does **not** support connecting
existing external wallets.

## Decision

**Keep Reown AppKit.** Rationale:

- Already implemented and working.
- Supports external wallets (MetaMask, Rainbow, Trust, etc.) via WalletConnect.
- Switching to Thirdweb or Privy would add migration effort without solving the
  Expo Go limitation — all external-wallet SDKs require dev builds.
- If account abstraction (ERC-4337) is needed later, it can be added at the
  server/contract level independently of the wallet SDK.

## References

- https://portal.thirdweb.com/react-native/v5
- https://expo.dev/solutions/crypto
- https://docs.privy.io/guides/react-native/quickstart
- https://web3auth.io/docs/sdk/pnp/react-native/
- https://magic.link/docs/blockchains/ethereum/react-native
- https://www.alchemy.com/docs/wallets/react-native/getting-started/getting-started-expo
