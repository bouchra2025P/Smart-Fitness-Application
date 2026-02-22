import { ethers } from "ethers";
import MARKET_ABI from "./abi/marketplace.json";
import FITX_ABI from "./abi/fitx.json";
import { CONTRACTS } from "./contracts";

// BUY PRODUCT WITH FITX (Smart Contract)
export async function buyProduct(productId: number, priceInWeiStr: string, quantity: number = 1) {
  // Use injected provider (MetaMask) only to keep flow decentralized
  if (typeof window !== "undefined" && (window as any).ethereum) {
    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    // 1. Approve Marketplace to spend FITX
    const fitx = new ethers.Contract(CONTRACTS.FITX, FITX_ABI, signer);

    // Convert string back to BigInt
    const priceInWei = BigInt(priceInWeiStr);
    const amountToApprove = priceInWei * BigInt(quantity);

    console.log(`Approving ${ethers.formatUnits(amountToApprove, 18)} FITX...`);
    const approveTx = await fitx.approve(CONTRACTS.MARKET_ADDRESS, amountToApprove);
    await approveTx.wait();
    console.log("Approval confirmed.");

    // 2. Buy Product
    const market = new ethers.Contract(
      CONTRACTS.MARKET_ADDRESS,
      MARKET_ABI,
      signer
    );

    console.log(`Buying product ${productId} (qty: ${quantity})...`);
    const tx = await market.buyProduct(productId, quantity);
    await tx.wait();

    return true;
  }

  throw new Error("No injected wallet available. Please connect a wallet (MetaMask).");
}