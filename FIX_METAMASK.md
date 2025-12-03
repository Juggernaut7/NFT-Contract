# 🔧 Quick Fix for MetaMask Import

## ❌ The Problem

You're trying to import **Token ID: 1**, but the NFT was minted with **Token ID: 0**

## ✅ Solution: Use These Exact Values

When importing in MetaMask, use:

```
Network: Sepolia Testnet
Contract Address: 0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204
Token ID: 0    ← USE ZERO, NOT 1!
```

## 🎯 Step-by-Step Fix

### 1. Switch to Sepolia Network in MetaMask
- Click network dropdown (top)
- Select **"Sepolia"** (or add it if not there)
- Network details:
  - Network Name: `Sepolia`
  - RPC URL: `https://eth-sepolia.g.alchemy.com/v2/B1bxShMC8AN292cRbfHCo`
  - Chain ID: `11155111`
  - Currency: `ETH`
  - Explorer: `https://sepolia.etherscan.io`

### 2. Check Your Wallet Address
The NFT owner is: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

- Copy your MetaMask address
- Does it match? 
  - ✅ **YES** → Continue to step 3
  - ❌ **NO** → You need to import the wallet that owns the NFT, OR transfer the NFT to your current wallet

### 3. Import NFT (CORRECT VALUES)
1. Go to MetaMask → **NFTs** tab
2. Click **"Import NFT"**
3. Enter:
   - **Address**: `0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204`
   - **Token ID**: `0` ⚠️ **ZERO, NOT ONE!**
4. Click **"Import"**

## 🔍 Verify Ownership First

Before importing, verify you own it:

1. Go to: https://sepolia.etherscan.io/address/0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204
2. Click **"Read Contract"** tab
3. Find function **`ownerOf`**
4. Enter Token ID: `0`
5. Click **"Query"**
6. Check if the address matches your MetaMask

Or view on Rarible:
https://testnet.rarible.com/token/0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204:0

## 🚨 Common Mistakes

❌ Using Token ID **1** → ✅ Use Token ID **0**
❌ On Ethereum Mainnet → ✅ Switch to Sepolia Testnet
❌ Wrong wallet address → ✅ Use wallet: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

## 💡 If Still Not Working

**Option 1: Transfer NFT to Your Current Wallet**
If your MetaMask address is different, transfer the NFT first:
```bash
# Update .env with your MetaMask address
TO_ADDRESS=0x...your_metamask_address...

# Then transfer
npm run transfer -- --network sepolia
```

**Option 2: Import the Private Key**
If you have access to the private key for `0xF39cE20c6A905157cF532890ed87b86f422774b7`, import that wallet into MetaMask.

---

**Remember: Token ID is 0 (zero), not 1!** 🎯


