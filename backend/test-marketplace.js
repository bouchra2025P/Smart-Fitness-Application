import { ethers } from "ethers";
import dotenv from "dotenv";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const MARKETPLACE_ABI = require("./abi/marketplace.json");

dotenv.config({ path: "backend/.env" });

async function main() {
    const rpcUrl = process.env.HEDERA_RPC;
    const marketAddress = process.env.MARKET_ADDRESS;

    console.log("RPC:", rpcUrl);
    console.log("Market Address:", marketAddress);

    if (!rpcUrl || !marketAddress) {
        console.error("Missing env vars");
        return;
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const marketContract = new ethers.Contract(marketAddress, MARKETPLACE_ABI, provider);

    try {
        const count = await marketContract.productCount();
        console.log("Product Count:", count.toString());

        for (let i = 1; i <= Number(count); i++) {
            const product = await marketContract.products(i);
            console.log(`Product ${i}:`, {
                name: product.name,
                price: product.price.toString(),
                stock: product.stock.toString(),
                exists: product.exists
            });
        }
    } catch (error) {
        console.error("Error fetching products:", error);
    }
}

main();
