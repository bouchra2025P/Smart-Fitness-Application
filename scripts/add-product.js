import {
  Client,
  TopicMessageSubmitTransaction
} from "@hashgraph/sdk";
import dotenv from "dotenv";
dotenv.config();

const client = Client.forTestnet().setOperator(
  process.env.OPERATOR_ID,
  process.env.OPERATOR_KEY
);

async function addProduct() {
  const message = {
    type: "PRODUCT_EVENT",
    event: "ADD",
    productId: 1,
    name: "Smart Fit Watch M2E",
    ipfsHash: "bafkreigh3f...hash",
    price: 850,
    stock: 12,
    partner: process.env.OPERATOR_ID,
    timestamp: Date.now()
  };

  const tx = await new TopicMessageSubmitTransaction({
    topicId: process.env.MARKETPLACE_TOPIC_ID,
    message: Buffer.from(JSON.stringify(message))
  }).execute(client);

  console.log("Produit ajouté sur Hedera (HCS)");
}

addProduct();