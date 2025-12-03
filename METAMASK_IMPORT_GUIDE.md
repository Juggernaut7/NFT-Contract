# MetaMask NFT Import Guide

## ✅ Correct NFT Details for MetaMask

**Important:** Make sure you're using the correct information and that your MetaMask wallet matches the owner address!

### NFT Details:
- **Network**: Sepolia Testnet (Ethereum)
- **Contract Address**: `0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204`
- **Token ID**: `0` (NOT 1!)
- **Owner Address**: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

## 🔧 Step-by-Step Import Instructions

### Step 1: Add Sepolia Network to MetaMask

If you don't have Sepolia testnet added:

1. Open MetaMask
2. Click on the network dropdown (top left)
3. Click "Add Network" → "Add a network manually"
4. Enter these details:
   - **Network Name**: Sepolia
   - **RPC URL**: `https://eth-sepolia.g.alchemy.com/v2/B1bxShMC8AN292cRbfHCo`
   - **Chain ID**: `11155111`
   - **Currency Symbol**: `ETH`
   - **Block Explorer URL**: `https://sepolia.etherscan.io`

5. Click "Save"

### Step 2: Switch to Sepolia Network

- Select "Sepolia" from the network dropdown in MetaMask

### Step 3: Verify Your Wallet Address

**CRITICAL:** The NFT was minted to address: `0xF39cE20c6A905157cF532890ed87b86f422774b7`

- Check your MetaMask address (copy it)
- If your address is **different**, you need to either:
  - Switch to the wallet that owns the NFT, OR
  - Transfer the NFT to your current wallet address first

### Step 4: Import NFT in MetaMask

1. In MetaMask, go to the **NFTs** tab
2. Click **"Import NFT"**
3. Enter the following information:
   - **Address**: `0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204`
   - **Token ID**: `0` ⚠️ **Make sure it's 0, not 1!**
4. Click "Import"

## ❌ Common Errors & Solutions

### Error: "NFT can't be added as the ownership details do not match"

**Possible causes:**

1. **Wrong Token ID** - You're using Token ID `1` instead of `0`
   - ✅ **Fix**: Use Token ID `0`

2. **Wrong Network** - You're on Mainnet instead of Sepolia
   - ✅ **Fix**: Switch to Sepolia testnet in MetaMask

3. **Wrong Wallet** - The NFT is in a different wallet
   - ✅ **Fix**: Check if you're using the wallet with address `0xF39cE20c6A905157cF532890ed87b86f422774b7`

4. **Contract not recognized** - Sometimes MetaMask needs time to sync
   - ✅ **Fix**: Wait a few minutes and try again, or check the contract on Etherscan first

## 🔍 Verify Ownership

To check if the NFT is actually in your wallet:

1. Go to: https://sepolia.etherscan.io/address/0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204
2. Click on the "Read Contract" tab
3. Call function `ownerOf` with Token ID `0`
4. Check if the returned address matches your MetaMask address

Or check on Rarible:
- https://testnet.rarible.com/token/0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204:0

## 📝 Quick Reference

```
Network: Sepolia Testnet
Contract: 0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204
Token ID: 0
Owner: 0xF39cE20c6A905157cF532890ed87b86f422774b7
```

## 🆘 Still Not Working?

If you still can't import:

1. **Double-check you're on Sepolia network** (not Mainnet!)
2. **Use Token ID 0** (not 1)
3. **Verify your wallet address matches**: `0xF39cE20c6A905157cF532890ed87b86f422774b7`
4. Try importing via the contract directly:
   - Go to the contract on Etherscan
   - Use MetaMask's "Connect Wallet" feature on Etherscan
   - View your NFTs from there

## 🔄 Transfer NFT to Different Wallet

If you need to transfer the NFT to a different wallet address, you can use the transfer script:

1. Update `.env` file:
   ```env
   CONTRACT_ADDRESS=0x70ef9F3dfc5e97393bFe820A28EaFb4b899E8204
   TOKEN_ID=0
   TO_ADDRESS=0x...your_new_wallet_address...
   ```

2. Run transfer script:
   ```bash
   npm run transfer -- --network sepolia
   ```

---

**Remember:** Always use Token ID **0** (zero), not 1! 🎯


