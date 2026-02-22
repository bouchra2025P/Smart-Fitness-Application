import { ethers } from "ethers";

export const provider = new ethers.JsonRpcProvider(
  "https://testnet.hashio.io/api"
);