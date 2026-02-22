const hre = require("hardhat");

async function main() {
  console.log("\n🚀 Déploiement HederaFit — All Smart Contracts...\n");

  // 1. FITX
  const FITX = await hre.ethers.getContractFactory("FITX");
  const fitx = await FITX.deploy();
  await fitx.waitForDeployment();
  const FITX_ADDRESS = await fitx.getAddress();
  console.log("✔️ FITX:", FITX_ADDRESS);

  // 2. UserRegistry
  const UserRegistry = await hre.ethers.getContractFactory("UserRegistry");
  const reg = await UserRegistry.deploy();
  await reg.waitForDeployment();
  const REGISTRY_ADDRESS = await reg.getAddress();
  console.log("✔️ UserRegistry:", REGISTRY_ADDRESS);

  // 3. AntiFraud (IMPORTANT : avant RewardEngine)
  const AntiFraud = await hre.ethers.getContractFactory("AntiFraud");
  const anti = await AntiFraud.deploy();
  await anti.waitForDeployment();
  const ANTIFRAUD_ADDRESS = await anti.getAddress();
  console.log("✔️ AntiFraud:", ANTIFRAUD_ADDRESS);

  // 4. RewardEngine (needs FITX + AntiFraud + UserRegistry)
  const RewardEngine = await hre.ethers.getContractFactory("RewardEngine");
  const reward = await RewardEngine.deploy(
    FITX_ADDRESS,
    ANTIFRAUD_ADDRESS,
    REGISTRY_ADDRESS
  );
  await reward.waitForDeployment();
  const REWARD_ADDRESS = await reward.getAddress();
  console.log("✔️ RewardEngine:", REWARD_ADDRESS);

  // 5. Marketplace
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const market = await Marketplace.deploy(FITX_ADDRESS);
  await market.waitForDeployment();
  const MARKET_ADDRESS = await market.getAddress();
  console.log("✔️ Marketplace:", MARKET_ADDRESS);

  // 6. Friends
  const Friends = await hre.ethers.getContractFactory("Friends");
  const friends = await Friends.deploy();
  await friends.waitForDeployment();
  const FRIENDS_ADDRESS = await friends.getAddress();
  console.log("✔️ Friends:", FRIENDS_ADDRESS);

  // 7. Chat
  const Chat = await hre.ethers.getContractFactory("Chat");
  const chat = await Chat.deploy();
  await chat.waitForDeployment();
  const CHAT_ADDRESS = await chat.getAddress();
  console.log("✔️ Chat:", CHAT_ADDRESS);

  // 8. PartnerManager
  const PartnerManager = await hre.ethers.getContractFactory("PartnerManager");
  const partner = await PartnerManager.deploy();
  await partner.waitForDeployment();
  const PARTNER_ADDRESS = await partner.getAddress();
  console.log("✔️ PartnerManager:", PARTNER_ADDRESS);

  const addresses = {
    FITX_ADDRESS,
    REGISTRY_ADDRESS,
    ANTIFRAUD_ADDRESS,
    REWARD_ADDRESS,
    MARKET_ADDRESS,
    FRIENDS_ADDRESS,
    CHAT_ADDRESS,
    PARTNER_ADDRESS
  };

  console.log("\n🎉 ADRESSES FINALES POUR TON FRONTEND :\n");
  console.log(addresses);

  const fs = require("fs");
  fs.writeFileSync("deployed_addresses.json", JSON.stringify(addresses, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});