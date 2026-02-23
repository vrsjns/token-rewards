import { expect } from 'chai';
import { ethers } from 'hardhat';
import { BountyRewards } from '../typechain-types';
import { HardhatEthersSigner } from '@nomicfoundation/hardhat-ethers/signers';

describe('BountyRewards', function () {
  let token: BountyRewards;
  let owner: HardhatEthersSigner;
  let user: HardhatEthersSigner;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
    const BountyRewards = await ethers.getContractFactory('BountyRewards');
    token = await BountyRewards.deploy('Bounty Rewards', 'BNTKN');
  });

  it('has correct name and symbol', async function () {
    expect(await token.name()).to.equal('Bounty Rewards');
    expect(await token.symbol()).to.equal('BNTKN');
  });

  it('has 18 decimals', async function () {
    expect(await token.decimals()).to.equal(18);
  });

  it('starts with zero total supply', async function () {
    expect(await token.totalSupply()).to.equal(0n);
  });

  it('owner can mint tokens', async function () {
    const amount = ethers.parseEther('100');
    await token.mint(user.address, amount);
    expect(await token.balanceOf(user.address)).to.equal(amount);
  });

  it('non-owner cannot mint tokens', async function () {
    const amount = ethers.parseEther('100');
    await expect(
      token.connect(user).mint(user.address, amount)
    ).to.be.revertedWithCustomError(token, 'OwnableUnauthorizedAccount');
  });

  it('minting increases total supply', async function () {
    const amount = ethers.parseEther('50');
    await token.mint(user.address, amount);
    expect(await token.totalSupply()).to.equal(amount);
  });

  it('deployer is the owner', async function () {
    expect(await token.owner()).to.equal(owner.address);
  });
});
