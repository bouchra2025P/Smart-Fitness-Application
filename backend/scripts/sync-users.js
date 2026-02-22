import { ethers } from "ethers";
import fs from "fs";
import dotenv from "dotenv";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const USER_REGISTRY_ABI = [
    "event UserRegistered(address indexed wallet, string emailHash, string hederaID)"
];

dotenv.config();

const USERS_FILE = "./data/users.json";
const RPC_URL = process.env.HEDERA_RPC || "https://testnet.hashio.io/api";
const REGISTRY_ADDRESS = "0x0ef385ffa84C064aeafa71b230da850620Ffc30F"; // From contracts.js

async function syncUsers() {
    console.log("🔄 Starting User Sync...");

    // 1. Load existing users
    if (!fs.existsSync("./data")) fs.mkdirSync("./data");
    let users = [];
    if (fs.existsSync(USERS_FILE)) {
        users = JSON.parse(fs.readFileSync(USERS_FILE));
    }
    console.log(`📂 Loaded ${users.length} existing users from backend.`);

    // 2. Connect to Blockchain
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const contract = new ethers.Contract(REGISTRY_ADDRESS, USER_REGISTRY_ABI, provider);

    // 3. Fetch ALL events (Chunked to avoid 7-day limit)
    const currentBlock = await provider.getBlockNumber();
    const startBlock = 0; // Or a known deployment block
    const chunkSize = 40000; // Safe chunk size

    console.log(`🔗 Fetching events from block ${startBlock} to ${currentBlock}...`);

    let newCount = 0;

    for (let i = startBlock; i < currentBlock; i += chunkSize) {
        const to = Math.min(i + chunkSize, currentBlock);
        console.log(`   Scanning blocks ${i} -> ${to}...`);

        try {
            const events = await contract.queryFilter("UserRegistered", i, to);

            for (const event of events) {
                const { wallet, emailHash } = event.args;

                // Check if user exists in backend
                const exists = users.find(u => u.evmAddress.toLowerCase() === wallet.toLowerCase());

                if (!exists) {
                    // We don't have the email/name, only hash and wallet.
                    // We'll store a placeholder or just the wallet/hash.
                    // Ideally we can't recover the email from hash.
                    // BUT for the purpose of "friend search by email", we can't help unless we know the email.
                    // However, if the user re-registers, they will be added.

                    // Wait, if we can't recover email, we can't add them to search-by-email index properly.
                    // But we can at least ensure they are in the system if we had a way to map hash -> email.
                    // Since we don't, this sync script is limited. 
                    // It can only verify existence.

                    // Actually, the user's issue is searching for an EXISTING account.
                    // If they know the email, they type it.
                    // The backend search needs the email to match.
                    // If the backend doesn't have the email, backend search fails.
                    // So this sync script CANNOT populate emails for old users.

                    // CONCLUSION: Old users MUST re-register (or just login and we capture it?) to get into the backend.
                    // But wait, re-registering on-chain fails if they exist.
                    // My backend /register endpoint is separate.
                    // I should allow the frontend to call backend /register ALONE if on-chain registration says "already exists".

                    console.log(`   Found on-chain user: ${wallet} (Email Hash: ${emailHash}) - Not in backend (cannot sync email)`);
                }
            }
        } catch (err) {
            console.error(`   ❌ Error fetching chunk ${i}-${to}:`, err.message);
        }
    }

    console.log("✅ Sync complete (Note: Cannot recover emails from hashes, so old users must re-register via frontend to update backend).");
}

syncUsers();
