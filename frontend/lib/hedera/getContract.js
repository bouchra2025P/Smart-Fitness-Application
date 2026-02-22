import { ethers } from "ethers";
import { provider, getSigner } from "./provider";

export const getContract = async (address, abi) => {
  const signer = await getSigner();
  return new ethers.Contract(address, abi, signer);
};