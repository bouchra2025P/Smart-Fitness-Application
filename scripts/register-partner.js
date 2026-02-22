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

async function addPartner() {
  const manager = ContractId.fromString(process.env.PARTNER_MANAGER_ID);

  const tx = await new ContractExecuteTransaction()
    .setContractId(manager)
    .setGas(200000)
    .setFunction("addPartner", {
      partner: process.env.NEW_PARTNER,
      name: "Gym Alpha",
      ipfsLogo: "bafy123hash"
    })
    .execute(client);

  await tx.getReceipt(client);

  console.log("Partenaire ajouté !");
}

addPartner();