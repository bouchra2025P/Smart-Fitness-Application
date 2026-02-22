import {
  Client,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  Hbar
} from "@hashgraph/sdk";
import dotenv from "dotenv";
dotenv.config();

const client = Client.forTestnet().setOperator(
  process.env.OPERATOR_ID,
  process.env.OPERATOR_KEY
);

async function main() {
  const tx = await new TokenCreateTransaction()
    .setTokenName("FITX Token")
    .setTokenSymbol("FITX")
    .setTokenType(TokenType.FungibleCommon)
    .setTreasuryAccountId(process.env.OPERATOR_ID)
    .setInitialSupply(0)                   // supply = 0 au début
    .setSupplyType(TokenSupplyType.Infinite)
    .setAdminKey(process.env.OPERATOR_KEY)
    .setSupplyKey(process.env.OPERATOR_KEY)
    .setDecimals(0)
    .execute(client);

  const receipt = await tx.getReceipt(client);

  console.log("FITX Token ID:", receipt.tokenId.toString());
}

main();