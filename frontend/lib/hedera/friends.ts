import { ethers } from "ethers";
import { CONTRACTS } from "./contracts";
import FRIENDS_ABI from "./abi/friends.json";

// init du contrat Friends using injected provider (MetaMask)
async function getContract() {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();

    return new ethers.Contract(
      CONTRACTS.FRIENDS,
      FRIENDS_ABI,
      signer
    );
  }

  throw new Error("No injected wallet available. Please connect a wallet (MetaMask).");
}

// envoyer une invitation d'ami
export async function sendFriendRequest(toAddress: string) {
  const contract = await getContract();
  const tx = await contract.sendRequest(toAddress);
  await tx.wait();
  return true;
}

// accepter une invitation
export async function acceptFriendRequest(fromAddress: string) {
  const contract = await getContract();
  const tx = await contract.acceptRequest(fromAddress);
  await tx.wait();
  return true;
}