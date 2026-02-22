import { Client, TopicCreateTransaction } from "@hashgraph/sdk";

const client = Client.forTestnet().setOperator(
    "0.0.6244052",
    "51e4f6e7ee382479f2ec489171ab2ccd8a94e4ebeee45d5487948fbbf80ec4ec"
);

async function main() {
    try {
        const tx = await new TopicCreateTransaction()
            .setTopicMemo("HederaFit_Marketplace_Topic")
            .execute(client);

        const receipt = await tx.getReceipt(client);
        console.log("Marketplace Topic ID:", receipt.topicId.toString());
        process.exit(0);
    } catch (err) {
        console.error("Error Message:", err.message);
        if (err.status) console.error("Status:", err.status.toString());
        process.exit(1);
    }
}

main();
