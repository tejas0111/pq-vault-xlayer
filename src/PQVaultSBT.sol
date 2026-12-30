// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// @title PQVaultSBT
/// @notice Minimal soulbound receipt token for PQ Vault savers. One token per address.
///         Only the vault may mint. Transfers and approvals always revert.
contract PQVaultSBT {
    string public constant name = "PQ Vault Saver";
    string public constant symbol = "PQSAVER";
    address public immutable minter;

    mapping(address => uint256) public balanceOf;
    mapping(uint256 => address) public ownerOf;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    error NotMinter();
    error ZeroAddress();
    error AlreadyMinted();
    error NotMinted();
    error Soulbound();

    constructor() {
        minter = msg.sender;
    }

    function mint(address to) external {
        if (msg.sender != minter) revert NotMinter();
        if (to == address(0)) revert ZeroAddress();
        uint256 id = uint256(uint160(to));
        if (ownerOf[id] != address(0)) revert AlreadyMinted();
        ownerOf[id] = to;
        balanceOf[to] = 1;
        emit Transfer(address(0), to, id);
    }

    /// @notice ERC-5192: every existing token is permanently locked.
    function locked(uint256 tokenId) external view returns (bool) {
        if (ownerOf[tokenId] == address(0)) revert NotMinted();
        return true;
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x01ffc9a7 // ERC-165
            || interfaceId == 0x80ac58cd // ERC-721
            || interfaceId == 0xb45a3c0e; // ERC-5192
    }

    function getApproved(uint256) external pure returns (address) {
        return address(0);
    }

    function isApprovedForAll(address, address) external pure returns (bool) {
        return false;
    }

    function approve(address, uint256) external pure {
        revert Soulbound();
    }

    function setApprovalForAll(address, bool) external pure {
        revert Soulbound();
    }

    function transferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256, bytes calldata) external pure {
        revert Soulbound();
    }
}
