import { Client, TopicMessageSubmitTransaction } from "@hashgraph/sdk";
import * as eccrypto from "eccrypto-js";
import { Buffer } from "buffer";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:9002";

export async function createChatTopic(user1: string, user2: string): Promise<string> {
    try {
        const response = await fetch(`${BACKEND_URL}/chat/create-topic`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user1, user2 })
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || "Failed to create topic");
        }

        return data.topicId;
    } catch (error) {
        console.error("Error creating chat topic:", error);
        throw error;
    }
}

/**
 * Get existing topic ID for two users
 */
export async function getChatTopicId(user1: string, user2: string): Promise<string | null> {
    try {
        const response = await fetch(`${BACKEND_URL}/chat/topic/${user1}/${user2}`);
        const data = await response.json();

        return data.success ? data.topicId : null;
    } catch (error) {
        console.error("Error getting chat topic:", error);
        return null;
    }
}

/**
 * Encrypt message using recipient's public key (ECIES)
 */
export async function encryptMessage(message: string, recipientPublicKey: string): Promise<string> {
    try {
        const publicKey = Buffer.from(recipientPublicKey.replace("0x", ""), "hex");
        const encrypted = await eccrypto.encrypt(publicKey, Buffer.from(message, "utf-8"));

        // Serialize encrypted data
        return JSON.stringify({
            iv: encrypted.iv.toString("hex"),
            ephemPublicKey: encrypted.ephemPublicKey.toString("hex"),
            ciphertext: encrypted.ciphertext.toString("hex"),
            mac: encrypted.mac.toString("hex")
        });
    } catch (error) {
        console.error("Error encrypting message:", error);
        throw error;
    }
}

/**
 * Decrypt message using private key (ECIES)
 */
export async function decryptMessage(encryptedData: string, privateKey: string): Promise<string> {
    try {
        const data = JSON.parse(encryptedData);
        const encrypted = {
            iv: Buffer.from(data.iv, "hex"),
            ephemPublicKey: Buffer.from(data.ephemPublicKey, "hex"),
            ciphertext: Buffer.from(data.ciphertext, "hex"),
            mac: Buffer.from(data.mac, "hex")
        };

        const privKey = Buffer.from(privateKey.replace("0x", ""), "hex");
        const decrypted = await eccrypto.decrypt(privKey, encrypted);

        return decrypted.toString("utf-8");
    } catch (error) {
        console.error("Error decrypting message:", error);
        return "[Encrypted message - unable to decrypt]";
    }
}

/**
 * Submit encrypted message to HCS topic via backend proxy
 */
export async function submitMessage(topicId: string, encryptedMessage: string): Promise<boolean> {
    try {
        const response = await fetch(`${BACKEND_URL}/chat/submit-message`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topicId, encryptedMessage })
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || "Failed to submit message");
        }

        console.log(`📤 Message submitted to topic ${topicId}`);
        return true;
    } catch (error) {
        console.error("Error submitting message:", error);
        throw error;
    }
}

/**
 * Get messages from HCS topic via Mirror Node
 */
/**
 * Get messages from HCS topic via Mirror Node
 */
export async function getMessagesFromTopic(topicId: string) {
    try {
        const mirrorNodeUrl = `https://testnet.mirrornode.hedera.com/api/v1/topics/${topicId}/messages?limit=100&order=desc`;

        const response = await fetch(mirrorNodeUrl);
        const data = await response.json();

        if (!data.messages) {
            return [];
        }

        // Decode messages
        const messages = data.messages.map((msg: any) => {
            const rawContent = Buffer.from(msg.message, "base64").toString("utf-8");
            let content = rawContent;
            let sender = "unknown";

            // Try to parse JSON payload (new format)
            try {
                const payload = JSON.parse(rawContent);
                if (payload.sender && payload.content) {
                    sender = payload.sender;
                    content = payload.content;
                }
            } catch (e) {
                // Legacy format (just encrypted string)
            }

            return {
                sender,
                content, // This is still encrypted
                timestamp: msg.consensus_timestamp,
                sequenceNumber: msg.sequence_number,
                encrypted: true
            };
        });

        return messages.reverse(); // Show oldest first
    } catch (error) {
        console.error("Error fetching messages from HCS:", error);
        return [];
    }
}

/**
 * Send encrypted chat message with sender info
 */
export async function sendChatMessage(
    topicId: string,
    message: string,
    recipientPublicKey: string,
    senderAddress: string
): Promise<boolean> {
    try {
        // Encrypt message
        const encryptedContent = await encryptMessage(message, recipientPublicKey);

        // Create structured payload
        const payload = JSON.stringify({
            sender: senderAddress,
            content: encryptedContent,
            timestamp: Date.now()
        });

        // Submit to HCS via backend proxy
        await submitMessage(topicId, payload);

        return true;
    } catch (error) {
        console.error("Error sending chat message:", error);
        throw error;
    }
}
