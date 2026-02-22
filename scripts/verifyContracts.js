import { ethers } from "ethers";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../backend/.env") });

async function verify() {
    const rpcUrl = process.env.HEDERA_RPC;

    const contracts = [
        { name: "RewardEngine", address: process.env.REWARD_ADDRESS },
        { name: "FITX", address: process.env.FITX_ADDRESS },
        { name: "UserRegistry", address: process.env.REGISTRY_ADDRESS },
        { name: "AntiFraud", address: process.env.ANTIFRAUD_ADDRESS },
        { name: "Marketplace", address: process.env.MARKET_ADDRESS },
        { name: "Friends", address: process.env.FRIENDS_ADDRESS },
        { name: "Chat", address: process.env.CHAT_ADDRESS },
        { name: "PartnerManager", address: process.env.PARTNER_ADDRESS }
    ];

    console.log(`Connecting to RPC: ${rpcUrl}`);
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    try {
        for (const contract of contracts) {
            if (!contract.address) {
                console.error(`❌ ${contract.name}: Address missing in .env`);
                continue;
            }

            const code = await provider.getCode(contract.address);
            if (code === '0x') {
                console.error(`⚠️ ${contract.name} (${contract.address}): Not found (no code)!`);
            } else {
                console.log(`✅ ${contract.name} (${contract.address}): Found (code length: ${code.length})`);
            }
        }

    } catch (error) {
        console.error("Error verifying contracts:", error);
    }
}

verify();
