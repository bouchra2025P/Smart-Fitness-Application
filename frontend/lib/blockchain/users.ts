import { ethers } from "ethers";
import { provider } from "../hedera/provider";
import { CONTRACTS } from "../hedera/contracts";

// UserRegistry Contract ABI
const USER_REGISTRY_ABI = [
    "function registerUser(string emailHash, string hederaID, uint256 weight, uint256 height, string goal) public",
    "function getUser(address wallet) public view returns (tuple(string emailHash, string hederaID, uint256 weight, uint256 height, string goal, bool exists))",
    "event UserRegistered(address indexed wallet, string emailHash, string hederaID)"
];

export interface UserProfile {
    emailHash: string;
    hederaID: string;
    weight: number;
    height: number;
    goal: string;
    exists: boolean;
}

/**
 * Register a new user on-chain
 */
export async function registerUser(
    emailHash: string,
    hederaID: string,
    weight: number,
    height: number,
    goal: string
) {
    if (typeof window === "undefined" || !(window as any).ethereum) {
        throw new Error("No wallet connected");
    }

    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    const registryContract = new ethers.Contract(
        CONTRACTS.USER_REGISTRY,
        USER_REGISTRY_ABI,
        signer
    );

    const tx = await registryContract.registerUser(
        emailHash,
        hederaID,
        weight,
        height,
        goal
    );
    await tx.wait();

    return { success: true, txHash: tx.hash };
}

/**
 * Get user profile from blockchain
 */
export async function getUserProfile(address: string): Promise<UserProfile | null> {
    try {
        const registryContract = new ethers.Contract(
            CONTRACTS.USER_REGISTRY,
            USER_REGISTRY_ABI,
            provider
        );

        const user = await registryContract.getUser(address);

        return {
            emailHash: user[0],
            hederaID: user[1],
            weight: Number(user[2]),
            height: Number(user[3]),
            goal: user[4],
            exists: user[5]
        };
    } catch (error) {
        console.error("User not found:", error);
        return null;
    }
}

/**
 * Search users by email hash (for friend search)
 */
export async function searchUsersByEmail(emailHash: string): Promise<string[]> {
    const registryContract = new ethers.Contract(
        CONTRACTS.USER_REGISTRY,
        USER_REGISTRY_ABI,
        provider
    );

    // Get current block and limit query to last 40000 blocks (~5-6 days) to avoid RPC "exceeds 7 days" error
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 40000);

    // Query UserRegistered events
    const filter = registryContract.filters.UserRegistered();
    const events = await registryContract.queryFilter(filter, fromBlock, currentBlock);

    const matches: string[] = [];
    for (const event of events) {
        if ((event as any).args?.emailHash === emailHash) {
            matches.push((event as any).args.wallet);
        }
    }

    return matches;
}
/**
 * Get Hedera public key from Mirror Node
 */
export async function getHederaPublicKey(hederaID: string): Promise<string | null> {
    try {
        const response = await fetch(`https://testnet.mirrornode.hedera.com/api/v1/accounts/${hederaID}`);
        const data = await response.json();

        if (data.key && data.key.key) {
            return data.key.key;
        }
        return null;
    } catch (error) {
        console.error("Error fetching Hedera public key:", error);
        return null;
    }
}
