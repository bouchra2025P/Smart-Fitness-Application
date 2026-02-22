import { ethers } from "ethers";
import CHAT_ABI from "./abi/chat.json";
import { CONTRACTS } from "./contracts";

async function getContract() {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    return new ethers.Contract(
      CONTRACTS.CHAT,
      CHAT_ABI,
      signer
    );
  }

  throw new Error("No injected wallet available. Please connect a wallet (MetaMask).");
}

export async function sendChatMessage(topic: string, encrypted: string) {
  const contract = await getContract();
  const tx = await contract.sendMessage(topic, encrypted);
  await tx.wait();
  return true;
}