import { ethers } from 'hardhat';

async function main() {
  const BountyRewards = await ethers.getContractFactory('BountyRewards');
  const name = process.env.TOKEN_NAME ?? 'Bounty Rewards';
  const symbol = process.env.TOKEN_SYMBOL ?? 'BNTKN';
  const token = await BountyRewards.deploy(name, symbol);
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log(`${name} (${symbol}) deployed to: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
