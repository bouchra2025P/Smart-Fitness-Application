import { AccountCreateTransaction, PrivateKey, Client } from "@hashgraph/sdk";

export async function createHederaAccount(evmPrivateKey: string) {
  // Clé ED25519 générée automatiquement pour Hedera
  const newHederaKey = PrivateKey.generateED25519();

  const client = Client.forTestnet().setOperator(
    process.env.NEXT_PUBLIC_OPERATOR_ID!,
    process.env.NEXT_PUBLIC_OPERATOR_KEY!
  );

  const tx = await new AccountCreateTransaction()
    .setKey(newHederaKey.publicKey)
    .setInitialBalance(100000000) // 1 Hbar pour tests
    .execute(client);

  const receipt = await tx.getReceipt(client);

  return {
    accountId: receipt.accountId.toString(),
    hederaPrivateKey: newHederaKey.toStringRaw(),
  };
}