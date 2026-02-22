import { ethers } from "ethers";
import { CONTRACTS } from "./contracts";
import REWARD_ABI from "./abi/rewardEngine.json";
import { provider } from "./provider";
import { BACKEND_URL } from "@/lib/config";
import { getEvmAddress } from "./tokens";

// Attempt to call RewardEngine.rewardUser on-chain using an injected wallet (MetaMask).
// Falls back to local balance if blockchain is unavailable.
export async function sendStepsToBlockchain(data: {
  hederaID?: string;
  steps: number;
  pressure: number;
}) {
  // Calculate reward amount
  const rewardAmount = Math.floor(data.steps / 50) + (data.steps >= 500 ? 20 : 0);

  // Try blockchain first
  if (typeof window !== "undefined" && (window as any).ethereum) {
    try {
      const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await browserProvider.getSigner();

      const userEvm = getEvmAddress();
      if (!userEvm) throw new Error("No evmAddress found. Connect wallet first.");

      const contract = new ethers.Contract(
        CONTRACTS.REWARD_ENGINE,
        REWARD_ABI,
        signer
      );

      // Try to send transaction
      const tx = await contract.rewardUser(userEvm, data.steps, data.pressure);
      await tx.wait();

      return { success: true, txHash: tx.hash, amount: rewardAmount };
    } catch (err) {
      console.warn("Blockchain reward failed, using local balance:", err);
      // Fall through to local balance
    }
  }

  // Fallback to local balance
  try {
    const { addBalance } = await import("@/lib/localBalance");
    addBalance(rewardAmount);
    console.log(`✅ Local reward: +${rewardAmount} FITX for ${data.steps} steps`);
    return { success: true, txHash: "local-" + Date.now(), amount: rewardAmount, local: true };
  } catch (localErr) {
    console.error("Local reward error:", localErr);
    throw new Error("Failed to process reward");
  }
}