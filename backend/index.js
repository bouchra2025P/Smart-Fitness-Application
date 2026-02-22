import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { ethers } from "ethers";
import { createRequire } from "module";
import { Client, TopicMessageSubmitTransaction } from "@hashgraph/sdk";
import { createTopic, getTopicId, submitMessage } from "./lib/hcs.js";
const require = createRequire(import.meta.url);
const FITX_ABI = require("./abi/fitx.json");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Simple file-based storage for invitations and users
import fs from "fs";
const INVITATIONS_FILE = "./data/invitations.json";
const USERS_FILE = "./data/users.json";

// Ensure data directory exists
if (!fs.existsSync("./data")) {
  fs.mkdirSync("./data");
}
if (!fs.existsSync(INVITATIONS_FILE)) {
  fs.writeFileSync(INVITATIONS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

// --------------------------------------------------
// 1) Provider + Wallet (Hedera JSON-RPC)
// --------------------------------------------------
const rpcUrl = process.env.HEDERA_RPC;
const operatorKey = process.env.OPERATOR_KEY;
const rewardAddress = process.env.REWARD_ADDRESS;

if (!rpcUrl || !operatorKey || !rewardAddress) {
  console.error("❌ Vérifie ton .env (HEDERA_RPC, OPERATOR_KEY, REWARD_ADDRESS)");
  process.exit(1);
}

const provider = new ethers.JsonRpcProvider(rpcUrl);
const wallet = new ethers.Wallet(operatorKey, provider);

console.log("✅ Backend connecté au RPC Hedera");
console.log("👤 Operator address:", wallet.address);

// --------------------------------------------------
// 2) Contrat RewardEngine
// --------------------------------------------------
const rewardAbi = [
  {
    inputs: [
      { name: "user", type: "address" },
      { name: "steps", type: "uint256" },
      { name: "pressure", type: "uint256" },
    ],
    name: "rewardUser",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];

const rewardContract = new ethers.Contract(
  rewardAddress,
  rewardAbi,
  wallet
);

// --------------------------------------------------
// 3) Route test
// --------------------------------------------------
app.get("/", (req, res) => {
  res.send("HederaFit Backend is running ✔");
});

// --------------------------------------------------
// 4) Route /reward
// --------------------------------------------------
app.post("/reward", async (req, res) => {
  try {
    const { userEvm, steps, pressure } = req.body;

    console.log("\n📩 /reward :", req.body);

    if (!userEvm || typeof steps !== "number" || typeof pressure !== "number") {
      return res.status(400).json({
        success: false,
        error: "userEvm, steps, pressure requis",
      });
    }

    console.log("🚀 Appel smart contract rewardUser...");
    const tx = await rewardContract.rewardUser(userEvm, steps, pressure, {
      gasLimit: 3000000
    });
    console.log("⏳ TX envoyée :", tx.hash);

    await tx.wait();

    return res.json({
      success: true,
      txHash: tx.hash,
    });

  } catch (err) {
    console.error("❌ /reward error :", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

// --------------------------------------------------
// 5) Route /balance
// --------------------------------------------------
// 🔥 ROUTE BALANCE (GET TOKEN FITX BALANCE)
app.post("/balance", async (req, res) => {
  try {
    const { evmAddress } = req.body;

    if (!evmAddress) {
      return res.json({ success: false, error: "evmAddress manquant" });
    }

    if (!process.env.FITX_ADDRESS) {
      return res.json({ success: false, error: "FITX_ADDRESS manquant dans .env" });
    }

    // On utilise le provider global déjà créé plus haut
    const contract = new ethers.Contract(
      process.env.FITX_ADDRESS,
      FITX_ABI,
      provider
    );

    const bal = await contract.balanceOf(evmAddress);

    // Si ton token a 18 décimales
    const human = Number(ethers.formatUnits(bal, 18));

    return res.json({
      success: true,
      balance: human,
    });
  } catch (err) {
    console.error("❌ /balance error:", err);
    return res.json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// 7) Route /mint-test -> mint FITX to an address (dev/test only)
// --------------------------------------------------
app.post("/mint-test", async (req, res) => {
  try {
    const { evmAddress, amount } = req.body;

    if (!evmAddress) {
      return res.status(400).json({ success: false, error: "evmAddress manquant" });
    }

    if (!process.env.FITX_ADDRESS) {
      return res.status(500).json({ success: false, error: "FITX_ADDRESS manquant dans .env" });
    }

    const mintAmount = amount ? String(amount) : "20";

    const contract = new ethers.Contract(
      process.env.FITX_ADDRESS,
      FITX_ABI,
      wallet
    );

    console.log(`🔧 Mint ${mintAmount} FITX to ${evmAddress}`);

    const tx = await contract.mint(evmAddress, ethers.parseUnits(mintAmount, 18));
    console.log("⏳ TX sent:", tx.hash);
    await tx.wait();

    return res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    // Log full error for debugging
    console.error("❌ /mint-test error:", err);

    // Try to extract common ethers error fields for more helpful client feedback
    const msg = (err && err.message) ? err.message : String(err);
    const code = (err && err.code) ? err.code : undefined;
    const reason = (err && err.reason) ? err.reason : undefined;
    const data = (err && err.data && err.data.message) ? err.data.message : undefined;

    const payload = {
      success: false,
      error: msg,
    };
    if (code) payload.code = code;
    if (reason) payload.reason = reason;
    if (data) payload.data = data;
    if (process.env.NODE_ENV !== 'production') {
      payload.stack = err.stack;
    }

    return res.status(500).json(payload);
  }
});

// --------------------------------------------------
// Debug endpoint: /token-debug (dev only)
// Returns FITX address, operator, RewardEngine balance and basic env info
// --------------------------------------------------
app.get('/token-debug', async (req, res) => {
  try {
    const fitx = process.env.FITX_ADDRESS || null;
    const rewardEngine = process.env.REWARD_ADDRESS || null;

    if (!fitx) {
      return res.json({ success: false, error: 'FITX_ADDRESS missing in .env' });
    }

    // Create contract instances
    const token = new ethers.Contract(fitx, FITX_ABI, provider);

    const rewardBalance = await token.balanceOf(rewardEngine || ethers.constants.AddressZero);
    const operatorBalance = await token.balanceOf(wallet.address);

    return res.json({
      success: true,
      fitxAddress: fitx,
      rewardEngineAddress: rewardEngine,
      operatorAddress: wallet.address,
      rewardEngineBalance: ethers.formatUnits(rewardBalance, 18),
      operatorBalance: ethers.formatUnits(operatorBalance, 18),
    });
  } catch (err) {
    console.error('/token-debug error', err);
    return res.status(500).json({ success: false, error: err.message, stack: err.stack });
  }
});

// --------------------------------------------------
// 6) Lancement serveur (try next ports if the chosen one is in use)
// --------------------------------------------------
const START_PORT = parseInt(process.env.PORT, 10) || 9000;
const MAX_PORT_TRIES = 10;

function tryListen(port, attemptsLeft) {
  const server = app.listen(port, () => {
    console.log(`🚀 HederaFit Backend running on port ${port}`);
  });

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Port ${port} already in use.`);
      server.close();
      if (attemptsLeft > 0) {
        const nextPort = port + 1;
        console.log(`Trying port ${nextPort} (attempts left: ${attemptsLeft - 1})`);
        tryListen(nextPort, attemptsLeft - 1);
      } else {
        console.error(`❌ No available ports found after trying ${MAX_PORT_TRIES} ports. Please free a port or set PORT in .env`);
        process.exit(1);
      }
      return;
    }
    console.error('❌ Server error:', err);
    process.exit(1);
  });
}
// Start trying to listen from START_PORT up to START_PORT+MAX_PORT_TRIES
tryListen(START_PORT, MAX_PORT_TRIES);

// --------------------------------------------------
// Email Verification with OTP (Nodemailer)
// --------------------------------------------------
import nodemailer from "nodemailer";

// In-memory code storage (for development)
const verificationCodes = new Map();

app.post("/send-code", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, error: "Email requis" });
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Store with expiration (5 minutes)
    verificationCodes.set(email, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000
    });

    // Configure Nodemailer Transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS, // Must be App Password
      },
    });

    // Send email
    try {
      await transporter.sendMail({
        from: `"HederaFit" <${process.env.MAIL_USER}>`,
        to: email,
        subject: "🔐 Votre code de vérification HederaFit",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0a0a0a; color: #fff;">
            <h1 style="color: #00d9ff; text-align: center;">🏃‍♂️ HederaFit</h1>
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin: 20px 0;">
              <h2 style="margin: 0 0 10px 0; color: #fff;">Votre code de vérification</h2>
              <div style="font-size: 48px; font-weight: bold; letter-spacing: 8px; color: #fff; margin: 20px 0;">
                ${code}
              </div>
              <p style="margin: 10px 0 0 0; color: #e0e0e0; font-size: 14px;">Ce code expire dans 5 minutes</p>
            </div>
            <p style="text-align: center; color: #888; font-size: 12px; margin-top: 30px;">
              Si vous n'avez pas demandé ce code, ignorez cet email.
            </p>
          </div>
        `
      });

      console.log(`✅ Email sent to ${email} via Gmail with code: ${code}`);
      return res.json({
        success: true,
        message: "Code envoyé par email",
        devCode: process.env.NODE_ENV === 'development' ? code : undefined
      });

    } catch (emailError) {
      console.error("❌ Nodemailer error:", emailError);

      // Fallback: Return code in development
      console.log(`\n📧 Email failed, verification code for ${email}: ${code}\n`);
      return res.json({
        success: true,
        message: "Code généré (email failed, check logs)",
        devCode: code // Always show in case of email failure
      });
    }

  } catch (err) {
    console.error("❌ /send-code error:", err);
    return res.json({ success: false, error: err.message });
  }
});

app.post("/verify-code", async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ success: false, error: "Email et code requis" });
    }

    // Check if code exists
    const storedData = verificationCodes.get(email);

    if (!storedData) {
      return res.json({ success: false, error: "Code non trouvé. Demandez un nouveau code." });
    }

    // Check expiration
    if (Date.now() > storedData.expiresAt) {
      verificationCodes.delete(email);
      return res.json({ success: false, error: "Code expiré. Demandez un nouveau code." });
    }

    // Verify code
    if (storedData.code !== code) {
      return res.json({ success: false, error: "Code incorrect" });
    }

    // Code is valid, delete it
    verificationCodes.delete(email);

    console.log(`✅ Email ${email} verified successfully`);
    return res.json({ success: true, message: "Email vérifié" });

  } catch (err) {
    console.error("❌ /verify-code error:", err);
    return res.json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// Referral System
// --------------------------------------------------
app.post("/invite", async (req, res) => {
  try {
    const { email, inviterAddress } = req.body;

    if (!email || !inviterAddress) {
      return res.status(400).json({ success: false, error: "Email et adresse de l'invitant requis" });
    }

    // 1. Store invitation
    const invitations = JSON.parse(fs.readFileSync(INVITATIONS_FILE));

    // Check if already invited
    const existing = invitations.find(i => i.email === email);
    if (existing) {
      return res.json({ success: false, error: "Cette personne a déjà été invitée." });
    }

    invitations.push({
      email,
      inviterAddress,
      date: Date.now(),
      status: "pending"
    });

    fs.writeFileSync(INVITATIONS_FILE, JSON.stringify(invitations, null, 2));

    // 2. Send Email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"HederaFit" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "🎁 Vous êtes invité à rejoindre HederaFit !",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0a0a0a; color: #fff;">
          <h1 style="color: #00d9ff; text-align: center;">🏃‍♂️ HederaFit</h1>
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; color: #fff;">Invitation Spéciale</h2>
            <p style="color: #e0e0e0; font-size: 16px;">
              Un ami (${inviterAddress.substring(0, 6)}...) vous invite à rejoindre HederaFit !
            </p>
            <p style="color: #fff; font-weight: bold; margin-top: 20px;">
              Rejoignez-nous et gagnez des tokens en bougeant !
            </p>
            <a href="http://localhost:3000/register" style="display: inline-block; background-color: #00d9ff; color: #000; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px;">
              Créer mon compte
            </a>
          </div>
        </div>
      `
    });

    console.log(`✅ Invitation sent to ${email} by ${inviterAddress}`);
    return res.json({ success: true, message: "Invitation envoyée !" });

  } catch (err) {
    console.error("❌ /invite error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/confirm-registration", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) return res.status(400).json({ success: false, error: "Email requis" });

    const invitations = JSON.parse(fs.readFileSync(INVITATIONS_FILE));
    const inviteIndex = invitations.findIndex(i => i.email === email && i.status === "pending");

    if (inviteIndex === -1) {
      return res.json({ success: false, message: "Pas de parrainage en attente pour cet email." });
    }

    const invite = invitations[inviteIndex];
    const rewardAmount = "50"; // Reward for inviter

    console.log(`🎉 Confirming referral for ${email}. Rewarding inviter ${invite.inviterAddress}...`);

    // Reward Inviter (Transfer FITX from Operator)
    if (process.env.FITX_ADDRESS) {
      const tokenContract = new ethers.Contract(process.env.FITX_ADDRESS, FITX_ABI, wallet);
      const tx = await tokenContract.transfer(invite.inviterAddress, ethers.parseUnits(rewardAmount, 18));
      await tx.wait();
      console.log(`💰 Sent ${rewardAmount} FITX to inviter ${invite.inviterAddress} (TX: ${tx.hash})`);
    }

    // Update status
    invitations[inviteIndex].status = "completed";
    invitations[inviteIndex].completedAt = Date.now();
    fs.writeFileSync(INVITATIONS_FILE, JSON.stringify(invitations, null, 2));

    return res.json({
      success: true,
      message: "Parrainage confirmé !",
      rewarded: true,
      amount: rewardAmount
    });

  } catch (err) {
    console.error("❌ /confirm-registration error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// User Registration (Backend Persistence)
// --------------------------------------------------
app.post("/register", async (req, res) => {
  try {
    const { email, evmAddress, name } = req.body;

    if (!email || !evmAddress || !name) {
      return res.status(400).json({ success: false, error: "Email, evmAddress, and name required" });
    }

    const users = JSON.parse(fs.readFileSync(USERS_FILE));

    // Check for duplicates
    const existingUser = users.find(u => u.email === email || u.evmAddress === evmAddress);
    if (existingUser) {
      return res.status(400).json({ success: false, error: "User already exists with this email or wallet address." });
    }

    const newUser = {
      id: Date.now(),
      email,
      evmAddress,
      name,
      createdAt: Date.now()
    };

    users.push(newUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    console.log(`✅ New user registered: ${name} (${email})`);
    return res.json({ success: true, message: "User registered successfully", user: newUser });

  } catch (err) {
    console.error("❌ /register error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Search users (Backend)
app.post("/search-users", (req, res) => {
  try {
    const { term } = req.body;
    if (!term) return res.json({ success: true, users: [] });

    const users = JSON.parse(fs.readFileSync(USERS_FILE));
    const lowerTerm = term.toLowerCase();

    const matches = users.filter(u =>
      u.email.toLowerCase().includes(lowerTerm) ||
      u.name.toLowerCase().includes(lowerTerm) ||
      u.evmAddress.toLowerCase() === lowerTerm
    );

    return res.json({ success: true, users: matches });
  } catch (err) {
    console.error("❌ /search-users error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// 7) Route /add-product -> publish product event to HCS (MARKETPLACE_TOPIC_ID)
// --------------------------------------------------

// --------------------------------------------------
// Extra dev route: /fund-reward -> transfer FITX from operator to RewardEngine
// Usage: POST { amount: "100" } (amount in human FITX units)
// --------------------------------------------------
app.post('/fund-reward', async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, error: 'amount is required' });
    }

    if (!process.env.FITX_ADDRESS || !process.env.REWARD_ADDRESS) {
      return res.status(500).json({ success: false, error: 'FITX_ADDRESS or REWARD_ADDRESS missing in .env' });
    }

    const tokenContract = new ethers.Contract(process.env.FITX_ADDRESS, FITX_ABI, wallet);

    console.log(`🔧 Transferring ${amount} FITX to RewardEngine (${process.env.REWARD_ADDRESS})`);

    const tx = await tokenContract.transfer(process.env.REWARD_ADDRESS, ethers.parseUnits(String(amount), 18));
    console.log('⏳ TX sent:', tx.hash);
    await tx.wait();

    return res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    console.error('❌ /fund-reward error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// Dev route: /fitx-admin -> return FITX admin and balances
// --------------------------------------------------
app.get('/fitx-admin', async (req, res) => {
  try {
    if (!process.env.FITX_ADDRESS) {
      return res.status(500).json({ success: false, error: 'FITX_ADDRESS missing in .env' });
    }

    const token = new ethers.Contract(process.env.FITX_ADDRESS, FITX_ABI, provider);

    // admin is a public variable on the FITX contract
    const admin = await token.admin();
    const rewardAddr = process.env.REWARD_ADDRESS || null;
    const operatorAddr = wallet.address;

    const rewardBal = rewardAddr ? await token.balanceOf(rewardAddr) : 0n;
    const operatorBal = await token.balanceOf(operatorAddr);

    return res.json({
      success: true,
      admin,
      rewardEngineAddress: rewardAddr,
      rewardEngineBalance: String(ethers.formatUnits(rewardBal, 18)),
      operatorAddress: operatorAddr,
      operatorBalance: String(ethers.formatUnits(operatorBal, 18)),
    });
  } catch (err) {
    console.error('/fitx-admin error', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// Dev route: /mint-to -> attempt to mint FITX from backend wallet
// Usage: POST { to: "0x...", amount: "20" }
// --------------------------------------------------
app.post('/mint-to', async (req, res) => {
  try {
    const { to, amount } = req.body;

    if (!to || !amount) {
      return res.status(400).json({ success: false, error: 'to and amount are required' });
    }

    if (!process.env.FITX_ADDRESS) {
      return res.status(500).json({ success: false, error: 'FITX_ADDRESS missing in .env' });
    }

    const tokenContract = new ethers.Contract(process.env.FITX_ADDRESS, FITX_ABI, wallet);

    console.log(`🔧 Attempting to mint ${amount} FITX to ${to} from operator ${wallet.address}`);

    const tx = await tokenContract.mint(to, ethers.parseUnits(String(amount), 18));
    console.log('⏳ Mint TX sent:', tx.hash);
    await tx.wait();

    return res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    console.error('/mint-to error', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

const MARKETPLACE_ABI = require("./abi/marketplace.json");

app.post("/add-product", async (req, res) => {
  try {
    const { name, ipfsHash, price, stock, partner } = req.body;

    if (!process.env.MARKET_ADDRESS) {
      return res.status(500).json({ success: false, error: "MARKET_ADDRESS manquant dans .env" });
    }

    // Add product to Smart Contract on Hedera
    const marketContract = new ethers.Contract(process.env.MARKET_ADDRESS, MARKETPLACE_ABI, wallet);
    console.log(`🚀 Adding product "${name}" to Hedera blockchain...`);
    console.log(`   Price: ${price} wei, Stock: ${stock}`);

    const txContract = await marketContract.addProduct(name, ipfsHash, price, stock);
    console.log(`⏳ Transaction sent: ${txContract.hash}`);

    await txContract.wait();
    console.log(`✅ Product added to Hedera blockchain!`);

    // Optional: Publish to HCS (Topic) for event logging
    try {
      if (process.env.MARKETPLACE_TOPIC_ID) {
        const message = {
          type: "PRODUCT_EVENT",
          event: "ADD",
          productId: Date.now(),
          name,
          ipfsHash,
          price,
          stock,
          partner: partner || wallet.address,
          timestamp: Date.now(),
        };

        const hederaClient = Client.forTestnet().setOperator(
          process.env.OPERATOR_ID,
          process.env.OPERATOR_KEY
        );

        const tx = await new TopicMessageSubmitTransaction({
          topicId: process.env.MARKETPLACE_TOPIC_ID,
          message: Buffer.from(JSON.stringify(message)),
        }).execute(hederaClient);

        console.log(`✅ HCS Message sent: ${tx.transactionId.toString()}`);
      }
    } catch (hcsErr) {
      console.warn("⚠️ HCS Logging failed (non-fatal):", hcsErr.message);
    }

    return res.json({
      success: true,
      txHash: txContract.hash,
      message: "Product added to Hedera blockchain"
    });
  } catch (err) {
    console.error("❌ /add-product error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
      details: "Failed to add product to blockchain. Check MARKET_ADDRESS and RPC connection."
    });
  }
});

// Debug endpoint to check marketplace products from Hedera blockchain
app.get('/marketplace-debug', async (req, res) => {
  try {
    if (!process.env.MARKET_ADDRESS) {
      return res.status(500).json({ success: false, error: 'MARKET_ADDRESS missing in .env' });
    }

    const marketContract = new ethers.Contract(process.env.MARKET_ADDRESS, MARKETPLACE_ABI, provider);

    const productCount = await marketContract.productCount();
    console.log('📦 Product Count on Hedera blockchain:', productCount.toString());

    const products = [];
    for (let i = 1; i <= Number(productCount); i++) {
      const product = await marketContract.products(i);

      if (product.exists) {
        products.push({
          id: i,
          name: product.name,
          ipfsHash: product.ipfsHash,
          price: product.price.toString(),
          stock: product.stock.toString(),
          owner: product.owner,
          exists: product.exists
        });
      }
    }

    console.log(`✅ Found ${products.length} products on Hedera blockchain`);

    return res.json({
      success: true,
      source: "hedera-blockchain",
      productCount: productCount.toString(),
      products
    });
  } catch (err) {
    console.error('❌ /marketplace-debug error:', err);
    return res.status(500).json({
      success: false,
      error: err.message,
      details: "Failed to fetch products from Hedera blockchain. Check MARKET_ADDRESS and RPC connection."
    });
  }
});

// Frontend-friendly products endpoint
app.get('/products', async (req, res) => {
  try {
    if (!process.env.MARKET_ADDRESS) {
      return res.status(500).json({ success: false, error: 'MARKET_ADDRESS missing' });
    }

    const marketContract = new ethers.Contract(process.env.MARKET_ADDRESS, MARKETPLACE_ABI, provider);

    const productCount = await marketContract.productCount();
    console.log(`📦 Fetching ${productCount} products from blockchain...`);

    const products = [];
    for (let i = 1; i <= Number(productCount); i++) {
      const product = await marketContract.products(i);

      if (product.exists) {
        products.push({
          id: i,
          name: product.name,
          image: product.ipfsHash,
          ipfsHash: product.ipfsHash,
          price: product.price.toString(),
          priceInWei: product.price.toString(),
          stock: Number(product.stock),
          partner: product.owner,
          owner: product.owner,
          type: "Product",
          rarity: "Common",
          stats: {}
        });
      }
    }

    console.log(`✅ Returning ${products.length} products to frontend`);

    return res.json({
      success: true,
      products
    });
  } catch (err) {
    console.error('❌ /products error', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------
// HCS Chat Endpoints
// --------------------------------------------------

// Create or get HCS topic for two users
app.post("/chat/create-topic", async (req, res) => {
  try {
    const { user1, user2 } = req.body;

    if (!user1 || !user2) {
      return res.status(400).json({ success: false, error: "user1 and user2 required" });
    }

    const result = await createTopic(user1, user2);
    return res.json(result);
  } catch (err) {
    console.error("❌ /chat/create-topic error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Get existing topic ID for two users
app.get("/chat/topic/:user1/:user2", (req, res) => {
  try {
    const { user1, user2 } = req.params;

    const topicId = getTopicId(user1, user2);

    if (!topicId) {
      return res.json({ success: false, error: "Topic not found" });
    }

    return res.json({ success: true, topicId });
  } catch (err) {
    console.error("❌ /chat/topic error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Submit encrypted message to HCS topic
app.post("/chat/submit-message", async (req, res) => {
  try {
    const { topicId, encryptedMessage } = req.body;

    if (!topicId || !encryptedMessage) {
      return res.status(400).json({
        success: false,
        error: "topicId and encryptedMessage required"
      });
    }

    // Submit message to HCS
    const result = await submitMessage(topicId, encryptedMessage);

    console.log(`✅ Message submitted to topic ${topicId}`);
    return res.json(result);
  } catch (err) {
    console.error("❌ /chat/submit-message error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});
