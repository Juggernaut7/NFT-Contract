# Quick Start Guide

Get your NFT project up and running in minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your configuration:
```env
# Required: Your wallet private key (for testnet only!)
PRIVATE_KEY=your_private_key_without_0x_prefix

# Required: Contract address (after deployment)
CONTRACT_ADDRESS=0x...

# Optional: Pinata for IPFS metadata storage
PINATA_API_KEY=your_pinata_key
PINATA_SECRET_KEY=your_pinata_secret
```

## Step 3: Compile Contracts

```bash
npm run compile
```

## Step 4: Run Tests

```bash
npm run test
```

You should see all tests passing! ✅

## Step 5: Deploy to Testnet

### Option A: Sepolia (Ethereum Testnet)

Make sure you have Sepolia ETH:
- Get testnet ETH from: https://sepoliafaucet.com/

Deploy:
```bash
npm run deploy:sepolia
```

Save the contract address to your `.env`:
```env
CONTRACT_ADDRESS=0x...your_deployed_address...
```

### Option B: Mumbai (Polygon Testnet)

Make sure you have Mumbai MATIC:
- Get testnet MATIC from: https://faucet.polygon.technology/

Deploy:
```bash
npm run deploy:mumbai
```

## Step 6: Mint Your First NFT

Using your Pinata CID (already configured):
```bash
npm run mint -- --network sepolia
```

Or with explicit network:
```bash
CONTRACT_ADDRESS=0x... npx hardhat run scripts/interactions/mint.ts --network sepolia
```

## Step 7: View on Rarible

After minting, your NFT will appear on Rarible testnet:
- Collection: `https://testnet.rarible.com/collection/<CONTRACT_ADDRESS>`
- Token: `https://testnet.rarible.com/token/<CONTRACT_ADDRESS>:<TOKEN_ID>`

## Testing in Remix IDE

1. Open [Remix IDE](https://remix.ethereum.org/)
2. Create new file: `MyNFT.sol`
3. Copy content from `contracts/MyNFT.sol`
4. Compile (version 0.8.24)
5. Deploy with parameters:
   - Name: `"MyNFT"`
   - Symbol: `"MNFT"`
   - Base URI: `"ipfs://"`
   - Max Supply: `10000`
   - Mint Price: `10000000000000000` (0.01 ETH in wei)
6. Test functions directly in Remix!

## Your IPFS Content

Your Pinata upload is already configured:
- CID: `bafybeifufdktks2ugbgwghpd5uwryx7mdq44l2xsvh74i5syzi5vvnohk4`
- This is used as the default image URI in the mint script

## Common Commands

| Command | Description |
|---------|-------------|
| `npm run compile` | Compile contracts |
| `npm run test` | Run tests |
| `npm run deploy:sepolia` | Deploy to Sepolia |
| `npm run mint -- --network sepolia` | Mint an NFT |
| `npm run query -- --network sepolia` | Query contract info |

## Troubleshooting

**"Insufficient funds" error?**
- Make sure you have enough testnet ETH/MATIC for gas + mint price

**Contract not showing on Rarible?**
- Wait a few minutes for the indexer to pick it up
- Verify the contract address is correct

**Import errors?**
- Run `npm install` again
- Make sure you're using Node.js v18+

## Next Steps

- ✅ Mint more NFTs with different metadata
- ✅ Transfer NFTs between addresses
- ✅ Update contract parameters (mint price, max supply)
- ✅ Deploy to mainnet (when ready!)

Happy minting! 🎨


