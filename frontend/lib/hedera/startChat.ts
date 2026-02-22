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

export async function startChat(withUser: string, topicId: string) {
  const chatContract = ContractId.fromString(process.env.NEXT_PUBLIC_CHAT_ID!);

  const tx = await new ContractExecuteTransaction()
    .setContractId(chatContract)
    .setGas(200000)
    .setFunction(
      "startChat",
      new ContractFunctionParameters()
        .addString(withUser)
        .addString(topicId)
    )
    .execute(client);

  return tx.getReceipt(client);
}
