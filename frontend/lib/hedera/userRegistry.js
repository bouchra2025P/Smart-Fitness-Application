import { ethers } from "ethers";
import { CONTRACTS } from "./contracts";
import registryABI from "./abi/userRegistry.json";

export async function registerUserOnChain({ evmAddress, email, weight, height, goal }) {
  if (typeof window !== "undefined" && (window).ethereum) {
    const browserProvider = new ethers.BrowserProvider((window).ethereum);
    const signer = await browserProvider.getSigner();

    const contract = new ethers.Contract(
      CONTRACTS.USER_REGISTRY,
      registryABI,
      signer
    );

    // The contract expects msg.sender to be the registering user, so evmAddress is not needed as an argument
    // The contract expects: emailHash, hederaID, weight, height, goal
    // For demo, we can pass empty string for hederaID
    const tx = await contract.registerUser(
      ethers.id(email),
      "", // hederaID (optional, can be empty)
      weight,
      height,
      goal
    );

    await tx.wait();
    return true;
  }

  throw new Error("No injected wallet available. Please connect a wallet (MetaMask).");
}