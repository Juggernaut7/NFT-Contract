// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MyNFT
 * @dev ERC721 NFT contract with minting, enumerable, and URI storage
 * Compatible with Rarible marketplace
 */
contract MyNFT is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable, ReentrancyGuard {
    // Base URI for token metadata
    string private _baseTokenURI;
    
    // Token counter for auto-incrementing token IDs
    uint256 private _tokenIdCounter;
    
    // Maximum supply (0 = unlimited)
    uint256 public maxSupply;
    
    // Price per NFT (in wei)
    uint256 public mintPrice;
    
    // Events
    event Minted(address indexed to, uint256 indexed tokenId, string tokenURI);
    event BaseURIUpdated(string newBaseURI);
    event MintPriceUpdated(uint256 newPrice);
    event MaxSupplyUpdated(uint256 newSupply);
    
    /**
     * @dev Constructor
     * @param name Token name
     * @param symbol Token symbol
     * @param baseTokenURI Base URI for token metadata
     * @param _maxSupply Maximum supply (0 for unlimited)
     * @param _mintPrice Price per NFT in wei
     */
    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI,
        uint256 _maxSupply,
        uint256 _mintPrice
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _baseTokenURI = baseTokenURI;
        maxSupply = _maxSupply;
        mintPrice = _mintPrice;
        _tokenIdCounter = 0;
    }
    
    /**
     * @dev Mint a new NFT to the specified address
     * @param to Address to mint the NFT to
     * @param tokenURI URI pointing to the token metadata (IPFS hash)
     * @return tokenId The newly minted token ID
     */
    function mint(address to, string memory tokenURI) 
        public 
        payable 
        nonReentrant 
        returns (uint256) 
    {
        require(to != address(0), "Cannot mint to zero address");
        require(msg.value >= mintPrice, "Insufficient payment");
        
        if (maxSupply > 0) {
            require(totalSupply() < maxSupply, "Max supply reached");
        }
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Minted(to, tokenId, tokenURI);
        
        return tokenId;
    }
    
    /**
     * @dev Mint multiple NFTs in a single transaction
     * @param to Address to mint the NFTs to
     * @param tokenURIs Array of URIs for each token
     * @return tokenIds Array of newly minted token IDs
     */
    function mintBatch(address to, string[] memory tokenURIs) 
        public 
        payable 
        nonReentrant 
        returns (uint256[] memory) 
    {
        require(to != address(0), "Cannot mint to zero address");
        require(msg.value >= mintPrice * tokenURIs.length, "Insufficient payment");
        
        if (maxSupply > 0) {
            require(totalSupply() + tokenURIs.length <= maxSupply, "Would exceed max supply");
        }
        
        uint256[] memory tokenIds = new uint256[](tokenURIs.length);
        
        for (uint256 i = 0; i < tokenURIs.length; i++) {
            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;
            
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, tokenURIs[i]);
            
            emit Minted(to, tokenId, tokenURIs[i]);
            tokenIds[i] = tokenId;
        }
        
        return tokenIds;
    }
    
    /**
     * @dev Owner-only mint function (free minting)
     * @param to Address to mint the NFT to
     * @param tokenURI URI pointing to the token metadata
     * @return tokenId The newly minted token ID
     */
    function ownerMint(address to, string memory tokenURI) 
        public 
        onlyOwner 
        returns (uint256) 
    {
        require(to != address(0), "Cannot mint to zero address");
        
        if (maxSupply > 0) {
            require(totalSupply() < maxSupply, "Max supply reached");
        }
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit Minted(to, tokenId, tokenURI);
        
        return tokenId;
    }
    
    /**
     * @dev Set the base URI for all tokens
     * @param baseURI New base URI
     */
    function setBaseURI(string memory baseURI) public onlyOwner {
        _baseTokenURI = baseURI;
        emit BaseURIUpdated(baseURI);
    }
    
    /**
     * @dev Update the mint price
     * @param newPrice New price in wei
     */
    function setMintPrice(uint256 newPrice) public onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }
    
    /**
     * @dev Update the max supply
     * @param newSupply New maximum supply
     */
    function setMaxSupply(uint256 newSupply) public onlyOwner {
        require(newSupply == 0 || newSupply >= totalSupply(), "Cannot set below current supply");
        maxSupply = newSupply;
        emit MaxSupplyUpdated(newSupply);
    }
    
    /**
     * @dev Withdraw contract balance
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdrawal failed");
    }
    
    /**
     * @dev Override to return base URI + token URI
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }
    
    /**
     * @dev Get the current token counter
     * @return Current token ID counter
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter;
    }
    
    // The following functions are overrides required by Solidity.
    
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
    
    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }
    
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}


