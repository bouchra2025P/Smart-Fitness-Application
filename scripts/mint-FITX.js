import {
  Client,
  TokenMintTransaction
} from "@hashgraph/sdk";
import dotenv from "dotenv";
dotenv.config();

const client = Client.forTestnet().setOperator(
  process.env.OPERATOR_ID,
  process.env.OPERATOR_KEY
);

async function main() {
  const tokenId = process.env.FITX_TOKEN_ID;

  const tx = await new TokenMintTransaction()
    .setTokenId(tokenId)
    .setAmount(100000000)       // 100 millions FITX
    .execute(client);

  const receipt = await tx.getReceipt(client);

  console.log("Mint receipt:", receipt.status.toString());
}

main();