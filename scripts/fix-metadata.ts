import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

/**
 * Fix metadata issue by updating base URI
 * This will prevent double "ipfs://" prefix for future mints
 */
async function main() {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS not set in .env file");
  }

  console.log("🔧 Fixing metadata configuration...\n");

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log("Updating from account:", signer.address);

  // Get contract
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const nft = MyNFT.attach(CONTRACT_ADDRESS);

  // Check current owner
  const owner = await nft.owner();
  console.log("Contract owner:", owner);

  if (owner.toLowerCase() !== signer.address.toLowerCase()) {
    throw new Error("Only the contract owner can update the base URI");
  }

  // Update base URI to empty string to prevent double prefix
  // Since tokenURI already includes "ipfs://", we don't need baseURI prefix
  console.log("\n📝 Updating base URI to empty string...");
  console.log("This prevents double 'ipfs://' prefix for future mints\n");

  try {
    const tx = await nft.setBaseURI("");
    console.log("Transaction hash:", tx.hash);
    console.log("⏳ Waiting for confirmation...");
    const receipt = await tx.wait();
    console.log("\n✅ Base URI updated successfully!");
    console.log("Future mints will use the full IPFS URI without double prefix");
    console.log("\n🔗 View transaction:");
    console.log(`  https://sepolia.etherscan.io/tx/${receipt?.hash}`);
  } catch (error: any) {
    console.error("❌ Update failed:", error.message);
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


