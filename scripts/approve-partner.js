import {
  Client,
  ContractExecuteTransaction,
  ContractId
} from "@hashgraph/sdk";
import dotenv from "dotenv";
dotenv.config();

const client = Client.forTestnet().setOperator(
  process.env.OPERATOR_ID,
  process.env.OPERATOR_KEY
);

async function approve() {

  const manager = ContractId.fromString(process.env.PARTNER_MANAGER_ID);

  const tx = await new ContractExecuteTransaction()
    .setContractId(manager)
    .setGas(200000)
    .setFunction("approvePartner", {
      partner: process.env.NEW_PARTNER
    })
    .execute(client);

  await tx.getReceipt(client);

  console.log("Partenaire approuvé !");
}

approve();