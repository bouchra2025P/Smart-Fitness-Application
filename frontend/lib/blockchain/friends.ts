import { ethers } from "ethers";
import { provider } from "../hedera/provider";
import { CONTRACTS } from "../hedera/contracts";

// Friends Contract ABI
const FRIENDS_ABI = [
    "function sendRequest(address to) public",
    "function acceptRequest(address from) public",
    "function isFriend(address a, address b) public view returns(bool)",
    "event FriendRequest(address indexed from, address indexed to)",
    "event FriendAccepted(address indexed from, address indexed to)"
];

/**
 * Send a friend request on-chain
 */
export async function sendFriendRequest(toAddress: string) {
    if (typeof window === "undefined" || !(window as any).ethereum) {
        throw new Error("No wallet connected");
    }

    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    const friendsContract = new ethers.Contract(
        CONTRACTS.FRIENDS,
        FRIENDS_ABI,
        signer
    );

    const tx = await friendsContract.sendRequest(toAddress);
    await tx.wait();

    return { success: true, txHash: tx.hash };
}

/**
 * Accept a friend request on-chain
 */
export async function acceptFriendRequest(fromAddress: string) {
    if (typeof window === "undefined" || !(window as any).ethereum) {
        throw new Error("No wallet connected");
    }

    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    const friendsContract = new ethers.Contract(
        CONTRACTS.FRIENDS,
        FRIENDS_ABI,
        signer
    );

    const tx = await friendsContract.acceptRequest(fromAddress);
    await tx.wait();

    return { success: true, txHash: tx.hash };
}

/**
 * Check if two addresses are friends
 */
export async function checkIsFriend(address1: string, address2: string): Promise<boolean> {
    const friendsContract = new ethers.Contract(
        CONTRACTS.FRIENDS,
        FRIENDS_ABI,
        provider
    );

    return await friendsContract.isFriend(address1, address2);
}

/**
 * Get pending friend requests for current user
 * This requires querying events from the blockchain
 */
export async function getPendingRequests(userAddress: string) {
    const friendsContract = new ethers.Contract(
        CONTRACTS.FRIENDS,
        FRIENDS_ABI,
        provider
    );

    // Get current block and limit query to last 50000 blocks (~7 days)
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 50000);

    // Query FriendRequest events where 'to' is the user
    const filter = friendsContract.filters.FriendRequest(null, userAddress);
    const events = await friendsContract.queryFilter(filter, fromBlock, currentBlock);

    const pending = [];
    for (const event of events) {
        const from = (event as any).args?.from;
        if (from) {
            // Check if already accepted
            const isFriend = await checkIsFriend(from, userAddress);
            if (!isFriend) {
                pending.push(from);
            }
        }
    }

    return pending;
}

/**
 * Get list of friends for a user
 */
export async function getFriendsList(userAddress: string) {
    const friendsContract = new ethers.Contract(
        CONTRACTS.FRIENDS,
        FRIENDS_ABI,
        provider
    );

    // Get current block and limit query to last 50000 blocks (~7 days)
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, currentBlock - 50000);

    // Query FriendAccepted events
    const sentFilter = friendsContract.filters.FriendAccepted(userAddress, null);
    const receivedFilter = friendsContract.filters.FriendAccepted(null, userAddress);

    const [sentEvents, receivedEvents] = await Promise.all([
        friendsContract.queryFilter(sentFilter, fromBlock, currentBlock),
        friendsContract.queryFilter(receivedFilter, fromBlock, currentBlock)
    ]);

    const friendsSet = new Set<string>();

    for (const event of sentEvents) {
        if ((event as any).args?.to) friendsSet.add((event as any).args.to);
    }

    for (const event of receivedEvents) {
        if ((event as any).args?.from) friendsSet.add((event as any).args.from);
    }

    return Array.from(friendsSet);
}
