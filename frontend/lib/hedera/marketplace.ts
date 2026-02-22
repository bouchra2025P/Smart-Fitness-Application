import { ethers } from "ethers";
import { CONTRACTS } from "./contracts";
import MARKETPLACE_ABI from "./abi/marketplace.json";

// Mock data - fallback
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: "Quantum Sprint Pro",
    price: 50,
    priceInWei: ethers.parseUnits("50", 18).toString(),
    stock: 10,
    partner: "Nike",
    type: "Sneaker",
    rarity: "Legendary",
    stats: { Speed: "+15%", Comfort: "A+", Durability: "98" },
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
  },
  {
    id: 2,
    name: "Hydration Boost",
    price: 5,
    priceInWei: ethers.parseUnits("5", 18).toString(),
    stock: 50,
    partner: "Gatorade",
    type: "Consumable",
    rarity: "Common",
    stats: { Energy: "+20", Recovery: "Fast" },
  },
  {
    id: 3,
    name: "Smart Fitness Band",
    price: 30,
    priceInWei: ethers.parseUnits("30", 18).toString(),
    stock: 25,
    partner: "Fitbit",
    type: "Gear",
    rarity: "Rare",
    stats: { Tracking: "GPS", Battery: "7 days" },
  }
];

export async function fetchProducts() {
  let allProducts = [...MOCK_PRODUCTS];

  try {
    console.log("Fetching products from Hedera Blockchain...");

    // Use public testnet RPC
    const provider = new ethers.JsonRpcProvider("https://testnet.hashio.io/api");

    const marketContract = new ethers.Contract(
      CONTRACTS.MARKETPLACE,
      MARKETPLACE_ABI,
      provider
    );

    const productCount = await marketContract.productCount();
    console.log(`Found ${productCount} products on blockchain`);

    const blockchainProducts = [];

    for (let i = 1; i <= Number(productCount); i++) {
      try {
        const product = await marketContract.products(i);

        if (product.exists) {
          blockchainProducts.push({
            id: 100 + i, // Offset ID to avoid conflict with mock
            blockchainId: i, // Original blockchain ID for smart contract calls
            name: product.name,
            price: Number(ethers.formatUnits(product.price, 18)),
            priceInWei: product.price.toString(),
            stock: Number(product.stock),
            partner: product.owner.substring(0, 6) + "..." + product.owner.substring(38), // Short address
            type: "Product", // Default type
            rarity: "Epic",  // Default rarity
            stats: { Source: "Blockchain" },
            image: product.ipfsHash.startsWith("http") ? product.ipfsHash : (product.ipfsHash ? `https://ipfs.io/ipfs/${product.ipfsHash}` : "")
          });
        }
      } catch (err) {
        console.error(`Error fetching product ${i}:`, err);
      }
    }

    if (blockchainProducts.length > 0) {
      allProducts = [...allProducts, ...blockchainProducts];
    }

  } catch (error) {
    console.error("Error fetching from blockchain:", error);
  }

  return allProducts;
}