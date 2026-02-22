const { ContractId } = require("@hashgraph/sdk");

const evm = process.argv[2];
if (!evm) throw new Error("Provide EVM address");

const id = ContractId.fromEvmAddress(0, 0, evm).toString();
console.log("Token ID =", id);