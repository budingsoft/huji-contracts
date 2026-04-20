// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract HuJiOrigin is ERC721, Ownable {
    struct TeapotRecord {
        bytes32 featureHash;
        bytes32 photoHash;
        address craftsman;
        uint64  mintedAt;
        uint16  batchNumber;
        string  clayType;
        uint16  firingTemp;
    }

    mapping(uint256 => TeapotRecord) public teapots;
    mapping(address => string)       public craftsmanProfile;
    mapping(address => bool)         public verifiedCraftsman;
    uint256 private _nextTokenId;

    event TeapotMinted(uint256 indexed tokenId, address indexed craftsman, bytes32 featureHash);
    event CraftsmanVerified(address indexed craftsman, string profileURI);

    constructor(address initialOwner) ERC721("HuJi Origin Teapot", "HUJI") Ownable(initialOwner) {}

    function verifyCraftsman(address craftsman, string calldata profileURI) external onlyOwner {
        require(bytes(profileURI).length > 0, "profile URI required");
        verifiedCraftsman[craftsman] = true;
        craftsmanProfile[craftsman] = profileURI;
        emit CraftsmanVerified(craftsman, profileURI);
    }
}
