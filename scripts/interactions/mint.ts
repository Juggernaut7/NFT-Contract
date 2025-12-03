import { ethers } from "hardhat";
import * as dotenv from "dotenv";
import { uploadToPinata, createMetadata } from "../../utils/ipfs";

dotenv.config();

/**
 * Mint NFT script
 * Usage: npx hardhat run scripts/interactions/mint.ts --network <network>
 */
async function main() {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
  const PINATA_API_KEY = process.env.PINATA_API_KEY;
  const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;

  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS not set in .env file");
  }

  console.log("🎨 Minting NFT...\n");

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log("Minting from account:", signer.address);
  
  const balance = await ethers.provider.getBalance(signer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

  // Get contract
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const nft = MyNFT.attach(CONTRACT_ADDRESS);

  // Get mint price
  const mintPrice = await nft.mintPrice();
  console.log("Mint price:", ethers.formatEther(mintPrice), "ETH\n");

  // Prepare metadata
  const tokenId = await nft.getCurrentTokenId();
  const metadataName = process.env.NFT_NAME || `MyNFT #${tokenId}`;
  const metadataDescription = process.env.NFT_DESCRIPTION || `This is token #${tokenId} from the MyNFT collection`;
  const imageUri = process.env.NFT_IMAGE_URI || "ipfs://bafkreibbcw3y53zxnoowzxaq46koxo7xcpx2ypc2apdl2jwwjxnk5un6fa"; // Using provided CID

  let tokenURI: string;

  // Upload metadata to IPFS if Pinata credentials are available
  if (PINATA_API_KEY && PINATA_SECRET_KEY) {
    console.log("📤 Uploading metadata to Pinata IPFS...");
    try {
      const metadata = createMetadata(
        metadataName,
        metadataDescription,
        imageUri,
        [
          { trait_type: "Token ID", value: Number(tokenId) },
          { trait_type: "Rarity", value: Number(tokenId) % 2 === 0 ? "Common" : "Rare" },
        ]
      );

      tokenURI = await uploadToPinata(metadata, {
        apiKey: PINATA_API_KEY,
        secretKey: PINATA_SECRET_KEY,
      });
      console.log("✅ Metadata uploaded to IPFS:", tokenURI);
    } catch (error: any) {
      console.error("❌ Failed to upload to Pinata, using provided URI:", error.message);
      tokenURI = imageUri; // Fallback to image URI
    }
  } else {
    console.log("⚠️  Pinata credentials not found, using provided image URI as tokenURI");
    tokenURI = imageUri;
  }

  console.log("\n🔨 Minting NFT...");
  
  try {
    // Mint the NFT
    const tx = await nft.mint(signer.address, tokenURI, { value: mintPrice });
    console.log("Transaction hash:", tx.hash);
    
    console.log("⏳ Waiting for confirmation...");
    const receipt = await tx.wait();
    
    // Find the Minted event
    const mintedEvent = receipt?.logs.find(
      (log: any) => {
        try {
          const parsed = nft.interface.parseLog(log);
          return parsed?.name === "Minted";
        } catch {
          return false;
        }
      }
    );

    if (mintedEvent) {
      const parsed = nft.interface.parseLog(mintedEvent);
      const mintedTokenId = parsed?.args[1];
      console.log("\n✅ NFT Minted Successfully!");
      console.log("  Token ID:", mintedTokenId.toString());
      console.log("  Token URI:", tokenURI);
      console.log("  Owner:", signer.address);
      console.log("\n🔗 View on Rarible:");
      console.log(`  https://testnet.rarible.com/token/${CONTRACT_ADDRESS}:${mintedTokenId.toString()}`);
      console.log("\n🔗 View on block explorer:");
      console.log(`  Transaction: ${receipt?.hash}`);
    }
  } catch (error: any) {
    console.error("❌ Minting failed:", error.message);
    if (error.reason) {
      console.error("Reason:", error.reason);
    }
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

