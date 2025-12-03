import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("🚀 Starting NFT contract deployment...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

  // Contract parameters
  const name = process.env.NFT_NAME || "MyNFT";
  const symbol = process.env.NFT_SYMBOL || "MNFT";
  const baseTokenURI = process.env.BASE_TOKEN_URI || "ipfs://";
  const maxSupply = process.env.MAX_SUPPLY ? parseInt(process.env.MAX_SUPPLY) : 10000; // 0 for unlimited
  const mintPrice = process.env.MINT_PRICE ? ethers.parseEther(process.env.MINT_PRICE) : ethers.parseEther("0.01"); // 0.01 ETH

  console.log("Contract Configuration:");
  console.log("  Name:", name);
  console.log("  Symbol:", symbol);
  console.log("  Base URI:", baseTokenURI);
  console.log("  Max Supply:", maxSupply === 0 ? "Unlimited" : maxSupply);
  console.log("  Mint Price:", ethers.formatEther(mintPrice), "ETH\n");

  // Deploy the contract
  const MyNFT = await ethers.getContractFactory("MyNFT");
  console.log("Deploying MyNFT contract...");
  
  const nft = await MyNFT.deploy(
    name,
    symbol,
    baseTokenURI,
    maxSupply,
    mintPrice
  );

  await nft.waitForDeployment();
  const address = await nft.getAddress();

  console.log("\n✅ MyNFT deployed to:", address);
  console.log("\n📋 Deployment Details:");
  console.log("  Network:", (await ethers.provider.getNetwork()).name, `(${(await ethers.provider.getNetwork()).chainId})`);
  console.log("  Deployer:", deployer.address);
  console.log("  Contract Address:", address);
  console.log("\n💡 Next steps:");
  console.log("  1. Save the contract address for interactions");
  console.log("  2. Verify the contract on block explorer (if on testnet)");
  console.log("  3. Update your interaction scripts with the contract address");
  console.log("  4. Check your NFT on Rarible: https://testnet.rarible.com/");

  // Wait a bit before verification (if needed)
  if (process.env.VERIFY_CONTRACT === "true") {
    console.log("\n⏳ Waiting for block confirmations before verification...");
    await new Promise((resolve) => setTimeout(resolve, 30000));
    
    console.log("Verifying contract on block explorer...");
    try {
      await hre.run("verify:verify", {
        address: address,
        constructorArguments: [name, symbol, baseTokenURI, maxSupply, mintPrice],
      });
      console.log("✅ Contract verified!");
    } catch (error: any) {
      console.log("❌ Verification failed:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });


