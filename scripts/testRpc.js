import { ethers } from "ethers";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../backend/.env") });

async function testConnection() {
    const rpcUrl = process.env.HEDERA_RPC;
    console.log(`Testing connection to: ${rpcUrl}`);

    try {
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const network = await provider.getNetwork();
        console.log("Connected to network:", network.name, network.chainId);

        const blockNumber = await provider.getBlockNumber();
        console.log("Current block number:", blockNumber);
    } catch (error) {
        console.error("Connection failed:", error);
    }
}

testConnection();
