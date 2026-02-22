import { Client, TopicCreateTransaction, TopicMessageSubmitTransaction, PrivateKey } from "@hashgraph/sdk";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to store topic mappings
const TOPICS_FILE = path.join(__dirname, "../data/chat-topics.json");

// Ensure data directory exists
const dataDir = path.dirname(TOPICS_FILE);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Load existing topics
function loadTopics() {
    if (fs.existsSync(TOPICS_FILE)) {
        const data = fs.readFileSync(TOPICS_FILE, "utf-8");
        return JSON.parse(data);
    }
    return {};
}

// Save topics
function saveTopics(topics) {
    fs.writeFileSync(TOPICS_FILE, JSON.stringify(topics, null, 2));
}

// Create Hedera client
function createClient() {
    const client = Client.forTestnet();

    const operatorId = process.env.HEDERA_ACCOUNT_ID;
    const operatorKey = PrivateKey.fromStringECDSA(process.env.HEDERA_PRIVATE_KEY);

    client.setOperator(operatorId, operatorKey);

    return client;
}

// Generate unique chat ID for two users (sorted to ensure consistency)
export function getChatId(user1, user2) {
    const sorted = [user1.toLowerCase(), user2.toLowerCase()].sort();
    return `${sorted[0]}_${sorted[1]}`;
}

/**
 * Create a new HCS topic for a chat between two users
 */
export async function createTopic(user1, user2) {
    const chatId = getChatId(user1, user2);
    const topics = loadTopics();

    // Check if topic already exists
    if (topics[chatId]) {
        return { success: true, topicId: topics[chatId], existing: true };
    }

    try {
        const client = createClient();

        // Create new topic
        const transaction = new TopicCreateTransaction()
            .setTopicMemo(`Chat between ${user1} and ${user2}`);

        const txResponse = await transaction.execute(client);
        const receipt = await txResponse.getReceipt(client);
        const topicId = receipt.topicId.toString();

        // Save topic mapping
        topics[chatId] = topicId;
        saveTopics(topics);

        console.log(`✅ Created HCS topic ${topicId} for ${user1} <-> ${user2}`);

        return { success: true, topicId, existing: false };
    } catch (error) {
        console.error("Error creating HCS topic:", error);
        throw error;
    }
}

/**
 * Get existing topic ID for two users
 */
export function getTopicId(user1, user2) {
    const chatId = getChatId(user1, user2);
    const topics = loadTopics();
    return topics[chatId] || null;
}

/**
 * Submit a message to an HCS topic
 * Note: In production, this should be done client-side to avoid centralization
 */
export async function submitMessage(topicId, message) {
    try {
        const client = createClient();

        const transaction = new TopicMessageSubmitTransaction()
            .setTopicId(topicId)
            .setMessage(message);

        const txResponse = await transaction.execute(client);
        const receipt = await txResponse.getReceipt(client);

        return { success: true, sequenceNumber: receipt.topicSequenceNumber };
    } catch (error) {
        console.error("Error submitting message to HCS:", error);
        throw error;
    }
}
