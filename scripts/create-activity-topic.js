import { Client, TopicCreateTransaction } from "@hashgraph/sdk";
import * as dotenv from "dotenv";
dotenv.config();

const client = Client.forTestnet().setOperator(
  process.env.OPERATOR_ID,
  process.env.OPERATOR_KEY
);

async function main() {
  const tx = await new TopicCreateTransaction()
    .setTopicMemo("HederaFit_ActivityTopic")
    .execute(client);

  const receipt = await tx.getReceipt(client);
  console.log("Activity Topic ID:", receipt.topicId.toString());
}

main();