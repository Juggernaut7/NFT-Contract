import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Query NFT script - Get information about the contract and tokens
 * Usage: npx hardhat run scripts/interactions/query.ts --network <network>
 */
async function main() {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
  const TOKEN_ID = process.env.TOKEN_ID;

  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS not set in .env file");
  }

  console.log("🔍 Querying NFT Contract...\n");

  // Get contract
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const nft = MyNFT.attach(CONTRACT_ADDRESS);

  // Get contract info
  console.log("📋 Contract Information:");
  console.log("  Address:", CONTRACT_ADDRESS);
  
  try {
    const name = await nft.name();
    const symbol = await nft.symbol();
    const owner = await nft.owner();
    const totalSupply = await nft.totalSupply();
    const currentTokenId = await nft.getCurrentTokenId();
    const maxSupply = await nft.maxSupply();
    const mintPrice = await nft.mintPrice();

    console.log("  Name:", name);
    console.log("  Symbol:", symbol);
    console.log("  Owner:", owner);
    console.log("  Total Supply:", totalSupply.toString());
    console.log("  Current Token ID:", currentTokenId.toString());
    console.log("  Max Supply:", maxSupply.toString() === "0" ? "Unlimited" : maxSupply.toString());
    console.log("  Mint Price:", ethers.formatEther(mintPrice), "ETH");
    
    console.log("\n🔗 Contract Links:");
    console.log(`  Rarible: https://testnet.rarible.com/collection/${CONTRACT_ADDRESS}`);
    console.log(`  Block Explorer: ${(await ethers.provider.getNetwork()).name} explorer`);
  } catch (error: any) {
    console.error("❌ Error fetching contract info:", error.message);
  }

  // Query specific token if TOKEN_ID is provided
  if (TOKEN_ID) {
    console.log(`\n🎨 Token #${TOKEN_ID} Information:`);
    
    try {
      const owner = await nft.ownerOf(TOKEN_ID);
      const tokenURI = await nft.tokenURI(TOKEN_ID);
      
      console.log("  Owner:", owner);
      console.log("  Token URI:", tokenURI);
      
      console.log("\n🔗 Token Links:");
      console.log(`  Rarible: https://testnet.rarible.com/token/${CONTRACT_ADDRESS}:${TOKEN_ID}`);
      
      // Try to fetch metadata if it's an IPFS URI
      if (tokenURI.startsWith("ipfs://")) {
        const ipfsHash = tokenURI.replace("ipfs://", "");
        console.log(`  IPFS Gateway: https://ipfs.io/ipfs/${ipfsHash}`);
        console.log(`  Pinata Gateway: https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
      }
    } catch (error: any) {
      console.error(`❌ Error fetching token #${TOKEN_ID} info:`, error.message);
    }
  } else {
    console.log("\n💡 Tip: Set TOKEN_ID in .env to query a specific token");
  }

  // List all tokens owned by a specific address
  const QUERY_ADDRESS = process.env.QUERY_ADDRESS;
  if (QUERY_ADDRESS) {
    console.log(`\n👤 Tokens owned by ${QUERY_ADDRESS}:`);
    
    try {
      const balance = await nft.balanceOf(QUERY_ADDRESS);
      console.log(`  Balance: ${balance.toString()} NFT(s)`);
      
      if (Number(balance) > 0) {
        const tokenIds: bigint[] = [];
        for (let i = 0; i < Number(balance); i++) {
          const tokenId = await nft.tokenOfOwnerByIndex(QUERY_ADDRESS, i);
          tokenIds.push(tokenId);
        }
        
        console.log("  Token IDs:", tokenIds.map(id => id.toString()).join(", "));
      }
    } catch (error: any) {
      console.error("❌ Error fetching tokens:", error.message);
    }
  } else {
    console.log("\n💡 Tip: Set QUERY_ADDRESS in .env to see tokens owned by an address");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


