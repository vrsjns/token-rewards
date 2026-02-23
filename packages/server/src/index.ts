import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import { ethers } from 'ethers';
import { mint } from './mint';
import { getAllBounties, getBounty, isClaimed, markClaimed } from './bounties';
import { createNonce, consumeNonce, issueToken } from './auth';
import { requireAuth } from './authMiddleware';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT ?? 3000;

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/bounties', (_req, res) => {
  res.json(getAllBounties());
});

app.get('/bounties/:id', (req, res) => {
  const bounty = getBounty(req.params.id);
  if (!bounty) {
    res.status(404).json({ error: 'Bounty not found' });
    return;
  }
  res.json(bounty);
});

// --- Auth routes ---

app.post('/auth/nonce', (req, res) => {
  const { address } = req.body;

  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    res.status(400).json({ error: 'Invalid Ethereum address' });
    return;
  }

  const { nonce, message } = createNonce(address);
  res.json({ nonce, message });
});

app.post('/auth/verify', async (req, res) => {
  const { address, signature, nonce } = req.body;

  if (!address || !signature || !nonce) {
    res.status(400).json({ error: 'Missing required fields: address, signature, nonce' });
    return;
  }

  if (!consumeNonce(address, nonce)) {
    res.status(403).json({ error: 'Invalid or expired nonce' });
    return;
  }

  const message = `Sign in to Token Rewards\n\nAddress: ${address}\nNonce: ${nonce}`;
  let recovered: string;
  try {
    recovered = ethers.verifyMessage(message, signature);
  } catch {
    res.status(403).json({ error: 'Invalid signature' });
    return;
  }

  if (recovered.toLowerCase() !== address.toLowerCase()) {
    res.status(403).json({ error: 'Signature does not match address' });
    return;
  }

  const token = await issueToken(address);
  res.json({ token });
});

// --- Protected routes ---

app.post('/mint', requireAuth, async (req, res) => {
  const address = req.walletAddress!;
  const { bountyId } = req.body;

  if (!bountyId) {
    res.status(400).json({ error: 'Missing required field: bountyId' });
    return;
  }

  const bounty = getBounty(bountyId);
  if (!bounty) {
    res.status(404).json({ error: 'Bounty not found' });
    return;
  }

  if (bounty.status !== 'open') {
    res.status(400).json({ error: 'Bounty is not open' });
    return;
  }

  if (isClaimed(bountyId, address)) {
    res.status(409).json({ error: 'Bounty already claimed by this address' });
    return;
  }

  try {
    const txHash = await mint(address, bounty.reward);
    markClaimed(bountyId, address);
    res.json({ txHash, to: address, amount: bounty.reward, bountyId });
  } catch (err) {
    console.error('Mint failed:', err);
    res.status(500).json({ error: 'Minting failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
