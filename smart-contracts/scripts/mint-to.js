import hre from "hardhat";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  // Accept target and amount from env or command-line
  const to = process.env.TO || process.argv[2] || process.env.OPERATOR_EVM;
  const amount = process.env.AMOUNT || process.argv[3];
  const fitx = process.env.FITX_ADDRESS;

  if (!to || !amount || !fitx) {
    console.error("Missing parameters. Usage examples:");
    console.error("  TO=0x... AMOUNT=100 FITX_ADDRESS=0x... npx hardhat run --network hedera scripts/mint-to.js");
    console.error("  OR: npx hardhat run --network hedera scripts/mint-to.js 0x... 100");
    throw new Error("TO, AMOUNT and FITX_ADDRESS are required");
  }

  const FITX = await hre.ethers.getContractAt("FITX", fitx);

  console.log(`Minting ${amount} FITX to ${to} using contract ${fitx}`);

  const tx = await FITX.mint(to, hre.ethers.parseUnits(String(amount), 18));
  await tx.wait();

  console.log("🎉 Mint transaction sent:", tx.hash);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
