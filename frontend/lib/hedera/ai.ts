import { ethers } from "ethers";

export async function submitAIPlan(plan: any) {
  // Generate hash of the plan (digital fingerprint)
  const hash = ethers.keccak256(
    ethers.toUtf8Bytes(JSON.stringify(plan))
  );

  // Return the hash directly without blockchain storage
  // The plan data is stored client-side and the hash serves as verification
  console.log("AI Plan generated with hash:", hash);
  return hash;
}