// Client-side HCS publisher helper.
// WARNING: publishing to topics from the browser requires the topic to accept the submitter's key.
// The user can provide a Hedera operator id/key in localStorage (not recommended for production).
export async function publishMessageToTopic(topicId: string, message: any, operatorId?: string, operatorKey?: string) {
  try {
    // Dynamic import to avoid bundling heavy SDK if unused
    const sdk = await import("@hashgraph/sdk");

    if (!operatorId || !operatorKey) {
      // Try reading operator from localStorage (developer convenience)
      if (typeof window !== "undefined") {
        operatorId = operatorId || localStorage.getItem("hederaOperatorId") || undefined;
        operatorKey = operatorKey || localStorage.getItem("hederaOperatorKey") || undefined;
      }
    }

    if (!operatorId || !operatorKey) {
      throw new Error("Operator credentials required to submit topic message from the browser.");
    }

    const { Client, TopicMessageSubmitTransaction } = sdk;

    // Create client for testnet by default; respect NEXT_PUBLIC_HEDERA_NETWORK if set in env (not accessible here)
    const client = Client.forTestnet().setOperator(operatorId, operatorKey);

    const payload = typeof message === "string" ? message : JSON.stringify(message);
    const encoded = typeof TextEncoder !== "undefined" ? new TextEncoder().encode(payload) : Buffer.from(payload);

    const tx = await new TopicMessageSubmitTransaction({
      topicId,
      message: encoded,
    }).execute(client);

    return tx.transactionId.toString();
  } catch (err) {
    console.error("publishMessageToTopic error:", err);
    throw err;
  }
}
