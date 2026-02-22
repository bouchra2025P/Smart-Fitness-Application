import {
  Client,
  ContractCreateFlow,
  FileCreateTransaction,
  Hbar
} from "@hashgraph/sdk";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const operatorId = process.env.OPERATOR_ID;
const operatorKey = process.env.OPERATOR_KEY;

const client = Client.forTestnet().setOperator(operatorId, operatorKey);

async function deploy(fileName) {
  const bytecode = fs.readFileSync(fileName);

  const fileCreate = await new FileCreateTransaction()
    .setKeys([operatorKey])
    .setContents(bytecode)
    .execute(client);

  const fileId = (await fileCreate.getReceipt(client)).fileId;

  const contractCreate = new ContractCreateFlow()
    .setBytecodeFileId(fileId)
    .setGas(4000000)
    .setInitialBalance(new Hbar(2));

  const tx = await contractCreate.execute(client);
  const receipt = await tx.getReceipt(client);

  return receipt.contractId.toString();
}

async function main() {
  console.log("Déploiement des smart contracts...");

  const userRegistry = await deploy("./smart-contracts/UserRegistry_sol_UserRegistry.bin");
  console.log("UserRegistry déployé:", userRegistry);

  const antiFraud = await deploy("./smart-contracts/AntiFraud_sol_AntiFraud.bin");
  console.log("AntiFraud déployé:", antiFraud);

  const rewardEngine = await deploy("./smart-contracts/RewardEngine_sol_RewardEngine.bin");
  console.log("RewardEngine déployé:", rewardEngine);
}
console.log("\n---- CONFIGURATION REWARD ENGINE ----");

const rewardEngineContractId = rewardEngine;
const antiFraudContractId = antiFraud;

// Adresse EVM virtuelle du token FITX
const tokenEvmAddress =
  "0x" +
  "000000000000000000000000000000000000000" +
  process.env.FITX_TOKEN_ID.split(".")[2];

console.log("FITX Token EVM Address:", tokenEvmAddress);

main();