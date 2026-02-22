import {
  Client,
  TopicMessageSubmitTransaction,
} from "@hashgraph/sdk";

const client = Client.forTestnet().setOperator(
  process.env.NEXT_PUBLIC_OPERATOR_ID!,
  process.env.NEXT_PUBLIC_OPERATOR_KEY!
);

// Remplace par ton ID HCS réel
const ACTIVITY_TOPIC_ID = process.env.NEXT_PUBLIC_ACTIVITY_TOPIC!;

export async function sendActivityEvent(event: any) {
  const message = Buffer.from(JSON.stringify(event));

  const tx = await new TopicMessageSubmitTransaction({
    topicId: ACTIVITY_TOPIC_ID,
    message,
  }).execute(client);

  await tx.getReceipt(client);

  return true;
}