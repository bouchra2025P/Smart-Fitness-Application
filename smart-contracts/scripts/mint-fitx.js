import hre from "hardhat";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const operator = signer.address;
  const fitx = process.env.FITX_ADDRESS;

  if (!fitx) {
    throw new Error("Missing env var FITX_ADDRESS");
  }

  const FITX = await hre.ethers.getContractAt("FITX", fitx);

  console.log("Minting 10,000 FITX to:", operator);

  // Mint 10,000 FITX
  const tx = await FITX.mint(operator, hre.ethers.parseEther("10000"));
  await tx.wait();

  console.log("🎉 10,000 FITX minted to:", operator);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});