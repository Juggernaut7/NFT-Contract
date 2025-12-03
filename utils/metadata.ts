/**
 * Helper functions for creating and managing NFT metadata
 */

export interface NFTMetadata {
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
 * Generate metadata for an NFT
 */
export function generateMetadata(
  tokenId: number,
  name: string,
  description: string,
  imageUri: string,
  attributes?: Array<{ trait_type: string; value: string | number }>
): NFTMetadata {
  return {
    name: name || `MyNFT #${tokenId}`,
    description: description || `This is token #${tokenId} from the MyNFT collection`,
    image: imageUri,
    attributes: attributes || [
      { trait_type: "Token ID", value: tokenId },
    ],
    external_url: `https://testnet.rarible.com/token/${tokenId}`,
  };
}

/**
 * Save metadata to JSON file (for manual IPFS upload)
 */
export function saveMetadataToFile(
  metadata: NFTMetadata,
  filePath: string
): void {
  const fs = require("fs");
  const path = require("path");

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(metadata, null, 2));
  console.log(`Metadata saved to ${filePath}`);
}


