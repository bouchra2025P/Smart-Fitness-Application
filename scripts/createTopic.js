import { Client, TopicCreateTransaction, PrivateKey } from "@hashgraph/sdk";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../backend/.env") });

async function main() {
    const operatorId = process.env.OPERATOR_ID;
    const operatorKey = process.env.OPERATOR_KEY;

    if (!operatorId || !operatorKey) {
        throw new Error("Environment variables OPERATOR_ID and OPERATOR_KEY must be present");
    }

    const client = Client.forTestnet();
    client.setOperator(operatorId, operatorKey);

    try {
        const transaction = new TopicCreateTransaction();
        const txResponse = await transaction.execute(client);
        const receipt = await txResponse.getReceipt(client);
        const topicId = receipt.topicId;

        console.log(`New Topic ID: ${topicId}`);
    } catch (error) {
        console.error("Error creating topic:", error);
        process.exit(1);
    }
}

main();
