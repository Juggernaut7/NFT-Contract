import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("MyNFT", function () {
  async function deployNFTFixture() {
    const [owner, addr1, addr2] = await ethers.getSigners();

    const name = "MyNFT";
    const symbol = "MNFT";
    const baseTokenURI = "ipfs://";
    const maxSupply = 100;
    const mintPrice = ethers.parseEther("0.01");

    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy(name, symbol, baseTokenURI, maxSupply, mintPrice);
    await nft.waitForDeployment();
    const address = await nft.getAddress();

    return { nft, owner, addr1, addr2, name, symbol, baseTokenURI, maxSupply, mintPrice, address };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      expect(await nft.owner()).to.equal(owner.address);
    });

    it("Should set the right name and symbol", async function () {
      const { nft, name, symbol } = await loadFixture(deployNFTFixture);
      expect(await nft.name()).to.equal(name);
      expect(await nft.symbol()).to.equal(symbol);
    });

    it("Should set the right max supply and mint price", async function () {
      const { nft, maxSupply, mintPrice } = await loadFixture(deployNFTFixture);
      expect(await nft.maxSupply()).to.equal(maxSupply);
      expect(await nft.mintPrice()).to.equal(mintPrice);
    });

    it("Should have zero total supply initially", async function () {
      const { nft } = await loadFixture(deployNFTFixture);
      expect(await nft.totalSupply()).to.equal(0);
    });
  });

  describe("Minting", function () {
    it("Should mint NFT with correct token ID", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "bafybeifufdktks2ugbgwghpd5uwryx7mdq44l2xsvh74i5syzi5vvnohk4";
      const mintPrice = await nft.mintPrice();

      const tx = await nft.mint(owner.address, tokenURI, { value: mintPrice });
      await tx.wait();

      expect(await nft.ownerOf(0)).to.equal(owner.address);
      // tokenURI will have baseURI prefix + the URI we set
      expect(await nft.tokenURI(0)).to.equal(`ipfs://${tokenURI}`);
      expect(await nft.totalSupply()).to.equal(1);
      expect(await nft.balanceOf(owner.address)).to.equal(1);
    });

    it("Should increment token ID correctly", async function () {
      const { nft, owner, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      await nft.mint(owner.address, tokenURI, { value: mintPrice });
      await nft.mint(addr1.address, tokenURI, { value: mintPrice });

      expect(await nft.ownerOf(0)).to.equal(owner.address);
      expect(await nft.ownerOf(1)).to.equal(addr1.address);
      expect(await nft.totalSupply()).to.equal(2);
    });

    it("Should emit Minted event", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      await expect(nft.mint(owner.address, tokenURI, { value: mintPrice }))
        .to.emit(nft, "Minted")
        .withArgs(owner.address, 0, tokenURI);
    });

    it("Should revert if minting without enough payment", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();
      const insufficientPayment = mintPrice - 1n;

      await expect(
        nft.mint(owner.address, tokenURI, { value: insufficientPayment })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should revert if minting to zero address", async function () {
      const { nft } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();
      const zeroAddress = ethers.ZeroAddress;

      await expect(
        nft.mint(zeroAddress, tokenURI, { value: mintPrice })
      ).to.be.revertedWith("Cannot mint to zero address");
    });

    it("Should respect max supply", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();
      const maxSupply = await nft.maxSupply();

      // Mint up to max supply
      for (let i = 0; i < Number(maxSupply); i++) {
        await nft.mint(owner.address, tokenURI, { value: mintPrice });
      }

      // Next mint should fail
      await expect(
        nft.mint(owner.address, tokenURI, { value: mintPrice })
      ).to.be.revertedWith("Max supply reached");
    });
  });

  describe("Owner Minting", function () {
    it("Should allow owner to mint for free", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";

      await nft.ownerMint(owner.address, tokenURI);

      expect(await nft.ownerOf(0)).to.equal(owner.address);
      expect(await nft.totalSupply()).to.equal(1);
    });

    it("Should not allow non-owner to mint for free", async function () {
      const { nft, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";

      await expect(
        nft.connect(addr1).ownerMint(addr1.address, tokenURI)
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
  });

  describe("Batch Minting", function () {
    it("Should mint multiple NFTs in one transaction", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();
      const batchSize = 3;
      const tokenURIs = Array(batchSize).fill(tokenURI);

      const tx = await nft.mintBatch(owner.address, tokenURIs, {
        value: mintPrice * BigInt(batchSize),
      });
      await tx.wait();

      expect(await nft.totalSupply()).to.equal(batchSize);
      expect(await nft.balanceOf(owner.address)).to.equal(batchSize);

      for (let i = 0; i < batchSize; i++) {
        expect(await nft.ownerOf(i)).to.equal(owner.address);
      }
    });

    it("Should revert batch mint if insufficient payment", async function () {
      const { nft, owner } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();
      const tokenURIs = [tokenURI, tokenURI];

      await expect(
        nft.mintBatch(owner.address, tokenURIs, {
          value: mintPrice, // Only paying for one
        })
      ).to.be.revertedWith("Insufficient payment");
    });
  });

  describe("Transfer", function () {
    it("Should transfer NFT correctly", async function () {
      const { nft, owner, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      await nft.mint(owner.address, tokenURI, { value: mintPrice });

      await nft.transferFrom(owner.address, addr1.address, 0);

      expect(await nft.ownerOf(0)).to.equal(addr1.address);
      expect(await nft.balanceOf(owner.address)).to.equal(0);
      expect(await nft.balanceOf(addr1.address)).to.equal(1);
    });
  });

  describe("Enumerable", function () {
    it("Should track all tokens", async function () {
      const { nft, owner, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      await nft.mint(owner.address, tokenURI, { value: mintPrice });
      await nft.mint(addr1.address, tokenURI, { value: mintPrice });
      await nft.mint(owner.address, tokenURI, { value: mintPrice });

      expect(await nft.totalSupply()).to.equal(3);
      expect(await nft.tokenByIndex(0)).to.equal(0);
      expect(await nft.tokenByIndex(1)).to.equal(1);
      expect(await nft.tokenByIndex(2)).to.equal(2);
    });

    it("Should track tokens by owner", async function () {
      const { nft, owner, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      await nft.mint(owner.address, tokenURI, { value: mintPrice });
      await nft.mint(addr1.address, tokenURI, { value: mintPrice });
      await nft.mint(owner.address, tokenURI, { value: mintPrice });

      expect(await nft.balanceOf(owner.address)).to.equal(2);
      expect(await nft.tokenOfOwnerByIndex(owner.address, 0)).to.equal(0);
      expect(await nft.tokenOfOwnerByIndex(owner.address, 1)).to.equal(2);
    });
  });

  describe("Owner Functions", function () {
    it("Should allow owner to update base URI", async function () {
      const { nft } = await loadFixture(deployNFTFixture);
      const newBaseURI = "ipfs://newbase/";

      await nft.setBaseURI(newBaseURI);
      // Note: We can't directly test _baseURI() as it's internal
      // But we can verify the event was emitted
      await expect(nft.setBaseURI(newBaseURI))
        .to.emit(nft, "BaseURIUpdated")
        .withArgs(newBaseURI);
    });

    it("Should allow owner to update mint price", async function () {
      const { nft } = await loadFixture(deployNFTFixture);
      const newPrice = ethers.parseEther("0.02");

      await nft.setMintPrice(newPrice);
      expect(await nft.mintPrice()).to.equal(newPrice);
    });

    it("Should allow owner to update max supply", async function () {
      const { nft } = await loadFixture(deployNFTFixture);
      const newSupply = 200n;

      await nft.setMaxSupply(newSupply);
      expect(await nft.maxSupply()).to.equal(newSupply);
    });

    it("Should allow owner to withdraw funds", async function () {
      const { nft, owner, addr1 } = await loadFixture(deployNFTFixture);
      const tokenURI = "ipfs://test";
      const mintPrice = await nft.mintPrice();

      // Mint some NFTs to generate funds
      await nft.connect(addr1).mint(addr1.address, tokenURI, { value: mintPrice });

      const contractBalance = await ethers.provider.getBalance(await nft.getAddress());
      expect(contractBalance).to.equal(mintPrice);

      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);

      const tx = await nft.withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);

      // Owner should receive the mint payment minus gas
      expect(ownerBalanceAfter).to.equal(ownerBalanceBefore + mintPrice - gasUsed);
    });

    it("Should not allow non-owner to call owner functions", async function () {
      const { nft, addr1 } = await loadFixture(deployNFTFixture);

      await expect(
        nft.connect(addr1).setBaseURI("ipfs://test")
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

      await expect(
        nft.connect(addr1).setMintPrice(ethers.parseEther("0.02"))
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");

      await expect(
        nft.connect(addr1).withdraw()
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
  });
});

