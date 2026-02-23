# ADR-002: Sign Once at Connect Time (JWT) Instead of Per-Request Wallet Signatures

## Status

Accepted

## Date

2026-02-09

## Context

The app lets users browse bounties and fulfill them to receive ERC-20 token rewards minted by the server. The server needs to verify that the caller owns the wallet address that should receive the tokens.

### Previous approach: sign every mint request

Each call to `POST /mint` required three fields: `address`, `bountyId`, and `signature`. The signature was produced by calling `personal_sign` via the WalletConnect relay, which deep-linked the user to MetaMask every time they tapped "Fulfill Bounty."

### Problems

1. **Broken WalletConnect relay.** When MetaMask opens, the React Native app is backgrounded. iOS suspends the app's network connections, killing the WalletConnect WebSocket relay. When the user returns after signing, the relay is gone and the app receives "session topic doesn't exist" errors. The response from MetaMask is lost.

2. **Poor UX.** Every bounty fulfillment required a full app-switch round-trip: app -> MetaMask -> approve signature -> back to app. Users had to leave the app repeatedly for an action that is conceptually just "claim this bounty."

3. **Race conditions on return.** Even when the relay survived, timing between the deep-link return, relay reconnection, and response delivery was fragile. Adding retries and reconnection logic made the client code complex and still unreliable.

## Decision

Sign **once** immediately after wallet connection, obtain a JWT from the server, and use that JWT as a Bearer token for all subsequent API calls. No further wallet interactions are needed after the initial sign-in.

### Authentication flow

```
User taps "Connect Wallet"
  -> AppKit modal -> deep-link to MetaMask -> wallet connected
  -> personal_sign fires (WC session is fresh and reliable)
  -> user approves in MetaMask, returns to app
  -> app sends signature to POST /auth/verify
  -> server verifies signature with ethers.verifyMessage, issues JWT (HS256, 7-day expiry)
  -> JWT stored in AsyncStorage

Subsequent API calls (e.g. POST /mint)
  -> Authorization: Bearer <jwt> header
  -> server verifies JWT, reads wallet address from `sub` claim
  -> no wallet interaction required
```

### Why this works

- `personal_sign` happens right after the WalletConnect pairing is established, when the relay WebSocket is fresh and the session is guaranteed to exist.
- After sign-in, the app never deep-links to MetaMask again. All API calls are plain HTTP with a JWT header.
- The WC relay can die, reconnect, or be cleaned up without affecting authenticated API calls.

## Consequences

### Positive

- **Reliable signing.** The single `personal_sign` call happens when the WC session is at its healthiest, eliminating relay timeout errors.
- **Fast bounty fulfillment.** Claiming a bounty is now a single HTTP request with no app switching, taking ~1 second instead of 10-20 seconds with the MetaMask round-trip.
- **Simpler client code.** No retry logic, no relay reconnection handling, no deep-link state management on the bounty detail screen.
- **Familiar pattern.** Sign-In with Ethereum (SIWE-style) is a well-understood authentication pattern in the web3 ecosystem.

### Negative

- **Server holds more trust.** The JWT proves the user authenticated once; individual mint requests are no longer independently signed by the wallet. If the JWT is stolen, an attacker could mint to that address until the token expires.
- **Token expiry management.** The client needs to handle expired JWTs (show "Sign In" again). Currently the JWT has a 7-day expiry.
- **Nonce storage is in-memory.** The server stores nonces in a `Map` with a 5-minute TTL. This is fine for a single-process server but would need Redis or similar for horizontal scaling.

### Mitigations

- The JWT `sub` claim is the wallet address, so a stolen token can only mint to the original address (the attacker doesn't choose the recipient).
- Bounty fulfillment has server-side guards (bounty must exist and be open), limiting what a stolen token can do.
- The 7-day expiry bounds the window of a compromised token.
- For production, the nonce store should move to a shared cache (Redis) and JWT_SECRET should come from a secrets manager.

## Alternatives Considered

### 1. Reconnect the WC relay after backgrounding

Attempted before this ADR. The relay reconnection was unreliable: sometimes the session was already expired on the relay side, sometimes the topic was garbage-collected. Even with retries, the success rate was too low for a core user flow.

### 2. Sign transactions directly (send raw tx from the client)

Would require users to hold SepoliaETH for gas. The server-side minting model was chosen specifically to avoid this. Switching to client-side transactions would contradict the project's goal of gasless token distribution.

### 3. Session-based auth (cookies) instead of JWT

Feasible but JWTs are stateless and work naturally with mobile clients and `fetch`. Cookies add complexity with SameSite, Secure flags, and cookie jars in React Native.
