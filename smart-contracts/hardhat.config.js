import "@nomicfoundation/hardhat-toolbox";
import dotenv from "dotenv";
dotenv.config();

export default {
  solidity: "0.8.20",
  networks: {
    hedera: {
      url: "https://testnet.hashio.io/api",
      accounts: [process.env.OPERATOR_KEY]
    }
  }
};