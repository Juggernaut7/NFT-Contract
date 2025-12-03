# ERC721 NFT Project

A complete ERC721 NFT project built with OpenZeppelin contracts and Hardhat. This project includes minting, metadata storage on IPFS, and full integration with Rarible marketplace.

## Features

- ✅ ERC721 NFT contract using OpenZeppelin standards
- ✅ Mintable NFTs with auto-incrementing token IDs
- ✅ Enumerable (for marketplace compatibility)
- ✅ URI storage for IPFS metadata
- ✅ Owner-only free minting
- ✅ Public paid minting
- ✅ Batch minting support
- ✅ IPFS integration via Pinata
- ✅ Comprehensive test suite
- ✅ Deployment scripts for testnets
- ✅ Interaction scripts (mint, transfer, query)
- ✅ Rarible marketplace compatible

## Project Structure

```
nft/
├── contracts/
│   └── MyNFT.sol              # Main ERC721 contract
├── scripts/
│   ├── deploy.ts              # Deployment script
│   └── interactions/
│       ├── mint.ts            # Mint NFT script
│       ├── transfer.ts        # Transfer NFT script
│       └── query.ts           # Query contract/token info
├── test/
│   └── MyNFT.test.ts          # Comprehensive test suite
├── utils/
│   ├── ipfs.ts                # IPFS/Pinata utilities
│   └── metadata.ts            # Metadata helpers
├── metadata/
│   └── sample.json            # Sample metadata structure
├── hardhat.config.ts          # Hardhat configuration
└── package.json               # Dependencies
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- A wallet with testnet ETH (for Sepolia) or MATIC (for Mumbai)
- Pinata account (optional, for IPFS storage)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Configure your `.env` file:
```env
# Network RPC URLs
SEPOLIA_RPC_URL=https://rpc.sepolia.org
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com

# Private Key (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# API Keys for block explorers
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Pinata IPFS Configuration (optional)
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key

# Contract Configuration (optional)
NFT_NAME=MyNFT
NFT_SYMBOL=MNFT
BASE_TOKEN_URI=ipfs://
MAX_SUPPLY=10000
MINT_PRICE=0.01
```

## Usage

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm run test
```

### Deploy to Testnet

#### Deploy to Sepolia (Ethereum Testnet):
```bash
npm run deploy:sepolia
```

#### Deploy to Mumbai (Polygon Testnet):
```bash
npm run deploy:mumbai
```

After deployment, save the contract address to your `.env` file:
```env
CONTRACT_ADDRESS=0x...
```

### Interact with the Contract

#### Mint an NFT:
```bash
npm run mint -- --network sepolia
```

Or with custom environment variables:
```bash
CONTRACT_ADDRESS=0x... npx hardhat run scripts/interactions/mint.ts --network sepolia
```

#### Transfer an NFT:
Set in `.env`:
```env
CONTRACT_ADDRESS=0x...
TOKEN_ID=0
TO_ADDRESS=0x...
```

Then run:
```bash
npm run transfer -- --network sepolia
```

#### Query Contract/Token Info:
```bash
npm run query -- --network sepolia
```

Or query specific token:
```bash
CONTRACT_ADDRESS=0x... TOKEN_ID=0 npx hardhat run scripts/interactions/query.ts --network sepolia
```

## Contract Functions

### Public Functions

- `mint(address to, string memory tokenURI)` - Mint an NFT (requires payment)
- `mintBatch(address to, string[] memory tokenURIs)` - Mint multiple NFTs
- `totalSupply()` - Get total number of minted NFTs
- `ownerOf(uint256 tokenId)` - Get owner of a token
- `tokenURI(uint256 tokenId)` - Get metadata URI for a token
- `balanceOf(address owner)` - Get number of NFTs owned by an address

### Owner Functions

- `ownerMint(address to, string memory tokenURI)` - Free mint (owner only)
- `setBaseURI(string memory baseURI)` - Update base URI
- `setMintPrice(uint256 newPrice)` - Update mint price
- `setMaxSupply(uint256 newSupply)` - Update max supply
- `withdraw()` - Withdraw contract balance

## IPFS Metadata

The project uses IPFS for storing NFT metadata. The sample metadata structure is:

```json
{
  "name": "MyNFT #0",
  "description": "This is a unique NFT...",
  "image": "ipfs://bafybeifufdktks2ugbgwghpd5uwryx7mdq44l2xsvh74i5syzi5vvnohk4",
  "attributes": [
    {
      "trait_type": "Token ID",
      "value": 0
    },
    {
      "trait_type": "Rarity",
      "value": "Common"
    }
  ],
  "external_url": "https://testnet.rarible.com/"
}
```

### Using Pinata for IPFS

1. Sign up at [Pinata](https://www.pinata.cloud/)
2. Get your API keys from the dashboard
3. Add them to your `.env` file
4. The mint script will automatically upload metadata to IPFS

### Your Current IPFS CID

You've already uploaded content to Pinata:
- CID: `bafybeifufdktks2ugbgwghpd5uwryx7mdq44l2xsvh74i5syzi5vvnohk4`
- File ID: `019adb57-a7d4-75bc-94e3-aa41f0232d52`

This CID is already configured in the mint script as the default image URI.

## Testing in Remix IDE

1. Go to [Remix IDE](https://remix.ethereum.org/)
2. Create a new file in the `contracts` folder
3. Copy the content from `contracts/MyNFT.sol`
4. In the "Solidity Compiler" tab, set compiler version to `0.8.24`
5. Compile the contract
6. In the "Deploy & Run Transactions" tab:
   - Connect to a local environment or testnet
   - Deploy with constructor parameters:
     - Name: "MyNFT"
     - Symbol: "MNFT"
     - Base URI: "ipfs://"
     - Max Supply: 10000 (or 0 for unlimited)
     - Mint Price: 10000000000000000 (0.01 ETH in wei)
7. Test the functions in Remix's interface

## Viewing on Rarible

After deploying and minting NFTs, you can view them on Rarible testnet:

1. Go to: https://testnet.rarible.com/
2. Search for your contract address: `https://testnet.rarible.com/collection/<CONTRACT_ADDRESS>`
3. View individual tokens: `https://testnet.rarible.com/token/<CONTRACT_ADDRESS>:<TOKEN_ID>`

The contract implements all required ERC721 interfaces (Enumerable, URIStorage) for full Rarible compatibility.

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run compile` | Compile Solidity contracts |
| `npm run test` | Run test suite |
| `npm run deploy:sepolia` | Deploy to Sepolia testnet |
| `npm run deploy:mumbai` | Deploy to Mumbai testnet |
| `npm run mint` | Mint an NFT (requires CONTRACT_ADDRESS) |
| `npm run transfer` | Transfer an NFT (requires CONTRACT_ADDRESS, TOKEN_ID, TO_ADDRESS) |
| `npm run query` | Query contract/token information |

## Troubleshooting

### Contract not appearing on Rarible
- Wait a few minutes after deployment for the indexer to pick it up
- Verify your contract implements ERC721Enumerable (it does!)
- Check that metadata URIs are accessible via IPFS gateways

### Minting fails
- Ensure you have enough ETH/MATIC for gas + mint price
- Check that mint price is set correctly
- Verify max supply hasn't been reached

### IPFS upload fails
- Verify Pinata API keys are correct
- Check your Pinata account has available storage
- Ensure metadata JSON is valid

## Security Considerations

- Never commit your `.env` file to version control
- Use a separate wallet for testing
- Always test on testnets before mainnet deployment
- Review contract code before deployment
- Set appropriate max supply and mint price

## License

MIT

## Resources

- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [ERC721 Standard](https://eips.ethereum.org/EIP-721)
- [Rarible Testnet](https://testnet.rarible.com/)
- [Pinata Documentation](https://docs.pinata.cloud/)


