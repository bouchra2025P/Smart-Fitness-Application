import {
  Client,
  ContractExecuteTransaction,
  ContractId,
  ContractFunctionParameters
} from "@hashgraph/sdk";

const client = Client.forTestnet().setOperator(
  process.env.NEXT_PUBLIC_OPERATOR_ID!,
  process.env.NEXT_PUBLIC_OPERATOR_KEY!
);

export async function rewardUser(userID: string, steps: number, pressure: number) {
  const contractId = ContractId.fromString(process.env.NEXT_PUBLIC_REWARD_ENGINE_ID!);

  const tx = await new ContractExecuteTransaction()
    .setContractId(contractId)
    .setGas(200000)
    .setFunction(
      "rewardUser",
      new ContractFunctionParameters()
        .addString(userID)   // Hedera AccountId ou EVM address en string
        .addUint32(steps)
        .addUint32(pressure)
    )
    .execute(client);

  return tx.getReceipt(client);
}
