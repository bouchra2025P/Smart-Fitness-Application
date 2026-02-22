import { ethers } from "ethers";
import { CONTRACTS } from "./contracts";
import USER_ABI from "./abi/userRegistry.json";
import { provider } from "./provider";

export async function registerUser({ email, hederaID, evmAddress }) {
  const privateKey = process.env.NEXT_PUBLIC_OPERATOR_PRIVATE_KEY;
  const signer = new ethers.Wallet(privateKey, provider);

  const contract = new ethers.Contract(
    CONTRACTS.USER_REGISTRY,
    USER_ABI,
    signer
  );

  const tx = await contract.registerUser(
    ethers.keccak256(ethers.toUtf8Bytes(email)),
    hederaID,
    evmAddress
  );

  await tx.wait();
  return true;
}