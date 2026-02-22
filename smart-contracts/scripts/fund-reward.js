import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  const rpc = process.env.HEDERA_RPC;
  const operatorKey = process.env.OPERATOR_KEY;
  const fitxAddress = process.env.FITX_ADDRESS;
  const rewardAddress = process.env.REWARD_ADDRESS;

  console.log("RPC       :", rpc);
  console.log("FITX      :", fitxAddress);
  console.log("REWARD    :", rewardAddress);

  if (!rpc || !operatorKey || !fitxAddress || !rewardAddress) {
    throw new Error("❌ Variables .env manquantes (HEDERA_RPC, OPERATOR_KEY, FITX_ADDRESS, REWARD_ADDRESS)");
  }

  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(operatorKey, provider);

  console.log("👤 From wallet:", wallet.address);

  // ABI minimal du token FITX (ERC20-like)
  const fitxAbi = [
    "function transfer(address to, uint256 amount) external returns (bool)",
    "function balanceOf(address owner) view returns (uint256)"
  ];

  const fitx = new ethers.Contract(fitxAddress, fitxAbi, wallet);

  // (optionnel) voir le solde actuel de l’operator
  const balBefore = await fitx.balanceOf(wallet.address);
  console.log("💰 Operator balance avant:", ethers.formatUnits(balBefore, 18));

  // Montant à envoyer au RewardEngine (1000 FITX)
  const amount = ethers.parseUnits("1000", 18);

  console.log(`🚀 Envoi de 1000 FITX vers RewardEngine: ${rewardAddress} ...`);
  const tx = await fitx.transfer(rewardAddress, amount);
  console.log("⏳ TX hash:", tx.hash);
  await tx.wait();
  console.log("✅ 1000 FITX envoyés à RewardEngine !");

  const balAfter = await fitx.balanceOf(wallet.address);
  console.log("💰 Operator balance après :", ethers.formatUnits(balAfter, 18));
}

main().catch((err) => {
  console.error("❌ fund-reward error:", err);
  process.exit(1);
});