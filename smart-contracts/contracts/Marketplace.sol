// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

interface IFITX {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract Marketplace {

    struct Product {
        string name;
        string ipfsHash;   // image + metadata sur IPFS
        uint256 price;
        uint256 stock;
        address owner;     // partenaire
        bool exists;
    }

    mapping(uint256 => Product) public products;
    uint256 public productCount = 0;

    IFITX public token;

    event ProductAdded(uint256 productId, string name, uint256 price);
    event ProductPurchased(uint256 productId, address buyer, uint256 quantity);

    constructor(address tokenAddress) {
        token = IFITX(tokenAddress);
    }

    function addProduct(
        string memory name,
        string memory ipfsHash,
        uint256 price,
        uint256 stock
    ) public {
        require(stock > 0, "Stock must be > 0");

        productCount++;
        products[productCount] = Product(
            name,
            ipfsHash,
            price,
            stock,
            msg.sender,
            true
        );

        emit ProductAdded(productCount, name, price);
    }

    function buyProduct(uint256 productId, uint256 quantity) public {

        Product storage p = products[productId];
        require(p.exists, "Product not found");
        require(p.stock >= quantity, "Not enough stock");

        uint256 total = p.price * quantity;

        // Paiement FITX
        token.transferFrom(msg.sender, p.owner, total);

        // Mise à jour stock
        p.stock -= quantity;

        emit ProductPurchased(productId, msg.sender, quantity);
    }
}