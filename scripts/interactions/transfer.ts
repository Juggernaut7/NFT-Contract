import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Transfer NFT script
 * Usage: npx hardhat run scripts/interactions/transfer.ts --network <network>
 */
async function main() {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
  const TOKEN_ID = process.env.TOKEN_ID;
  const TO_ADDRESS = process.env.TO_ADDRESS;

  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS not set in .env file");
  }

  if (!TOKEN_ID) {
    throw new Error("TOKEN_ID not set in .env file (set it as TOKEN_ID=0)");
  }

  if (!TO_ADDRESS) {
    throw new Error("TO_ADDRESS not set in .env file (set it as TO_ADDRESS=0x...)");
  }

  console.log("🔄 Transferring NFT...\n");

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log("Transferring from account:", signer.address);
  console.log("To address:", TO_ADDRESS);
  console.log("Token ID:", TOKEN_ID);
  console.log("");

  // Get contract
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const nft = MyNFT.attach(CONTRACT_ADDRESS);

  // Check if token exists
  try {
    const owner = await nft.ownerOf(TOKEN_ID);
    console.log("Current owner:", owner);

    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
      throw new Error(`You are not the owner of token ${TOKEN_ID}`);
    }
  } catch (error: any) {
    console.error("❌ Error checking token ownership:", error.message);
    process.exit(1);
  }

  // Transfer the NFT
  try {
    console.log("🔨 Transferring NFT...");
    const tx = await nft.transferFrom(signer.address, TO_ADDRESS, TOKEN_ID);
    console.log("Transaction hash:", tx.hash);
    
    console.log("⏳ Waiting for confirmation...");
    const receipt = await tx.wait();
    
    console.log("\n✅ NFT Transferred Successfully!");
    console.log("  From:", signer.address);
    console.log("  To:", TO_ADDRESS);
    console.log("  Token ID:", TOKEN_ID);
    console.log("\n🔗 View on block explorer:");
    console.log(`  Transaction: ${receipt?.hash}`);
    console.log("\n🔗 View on Rarible:");
    console.log(`  https://testnet.rarible.com/token/${CONTRACT_ADDRESS}:${TOKEN_ID}`);
  } catch (error: any) {
    console.error("❌ Transfer failed:", error.message);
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


