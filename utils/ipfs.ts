import axios from "axios";
import FormData from "form-data";
import * as fs from "fs";
import * as path from "path";

/**
 * IPFS utility functions for uploading NFT metadata
 * Supports both Pinata and local IPFS node
 */

interface PinataConfig {
  apiKey: string;
  secretKey: string;
}

interface Metadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
  external_url?: string;
  animation_url?: string;
}

/**
 * Upload metadata to Pinata IPFS
 */
export async function uploadToPinata(
  metadata: Metadata,
  pinataConfig: PinataConfig
): Promise<string> {
  const url = "https://api.pinata.cloud/pinning/pinJSONToIPFS";

  const data = JSON.stringify({
    pinataOptions: {
      cidVersion: 1,
    },
    pinataContent: metadata,
  });

  try {
    const response = await axios.post(url, data, {
      headers: {
        "Content-Type": "application/json",
        pinata_api_key: pinataConfig.apiKey,
        pinata_secret_api_key: pinataConfig.secretKey,
      },
    });

    const ipfsHash = response.data.IpfsHash;
    return `ipfs://${ipfsHash}`;
  } catch (error: any) {
    console.error("Error uploading to Pinata:", error.message);
    throw new Error(`Failed to upload to Pinata: ${error.message}`);
  }
}

/**
 * Upload image file to Pinata IPFS
 */
export async function uploadImageToPinata(
  imagePath: string,
  pinataConfig: PinataConfig
): Promise<string> {
  const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";

  const formData = new FormData();
  const file = fs.createReadStream(imagePath);
  const fileName = path.basename(imagePath);

  formData.append("file", file);

  const metadata = JSON.stringify({
    name: fileName,
  });
  formData.append("pinataMetadata", metadata);

  const options = JSON.stringify({
    cidVersion: 1,
  });
  formData.append("pinataOptions", options);

  try {
    const response = await axios.post(url, formData, {
      headers: {
        ...formData.getHeaders(),
        pinata_api_key: pinataConfig.apiKey,
        pinata_secret_api_key: pinataConfig.secretKey,
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    const ipfsHash = response.data.IpfsHash;
    return `ipfs://${ipfsHash}`;
  } catch (error: any) {
    console.error("Error uploading image to Pinata:", error.message);
    throw new Error(`Failed to upload image to Pinata: ${error.message}`);
  }
}

/**
 * Create NFT metadata object
 */
export function createMetadata(
  name: string,
  description: string,
  imageUri: string,
  attributes?: Array<{ trait_type: string; value: string | number }>,
  externalUrl?: string,
  animationUrl?: string
): Metadata {
  return {
    name,
    description,
    image: imageUri,
    attributes,
    external_url: externalUrl,
    animation_url: animationUrl,
  };
}

/**
 * Upload metadata to local IPFS node (if running)
 */
export async function uploadToLocalIPFS(
  metadata: Metadata,
  ipfsApiUrl: string = "http://localhost:5001"
): Promise<string> {
  try {
    const response = await axios.post(
      `${ipfsApiUrl}/api/v0/add`,
      JSON.stringify(metadata),
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const ipfsHash = response.data.Hash;
    return `ipfs://${ipfsHash}`;
  } catch (error: any) {
    console.error("Error uploading to local IPFS:", error.message);
    throw new Error(
      `Failed to upload to local IPFS. Make sure IPFS is running at ${ipfsApiUrl}`
    );
  }
}

/**
 * Helper function to generate sample metadata
 */
export function generateSampleMetadata(tokenId: number): Metadata {
  const attributes = [
    { trait_type: "Generation", value: Math.floor(tokenId / 10) + 1 },
    { trait_type: "Rarity", value: tokenId % 2 === 0 ? "Common" : "Rare" },
    { trait_type: "Token ID", value: tokenId },
  ];

  return createMetadata(
    `MyNFT #${tokenId}`,
    `This is a unique NFT with token ID ${tokenId}. Part of the MyNFT collection.`,
    `ipfs://QmYourImageHashHere/${tokenId}.png`, // Replace with actual image hash
    attributes,
    `https://yourapp.com/nft/${tokenId}`
  );
}


