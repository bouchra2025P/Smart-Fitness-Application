import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// Quick one-off mail tester for the HederaFit backend.
// Usage:
// 1) Put your credentials into `backend/.env` (MAIL_USER, MAIL_PASS).
// 2) Run: `node test-mail.js`

async function main(){
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    console.error("Please set MAIL_USER and MAIL_PASS in .env before running this test.");
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: process.env.MAIL_USER,
      subject: "HederaFit test mail",
      text: "This is a test message from HederaFit backend.",
    });
    console.log("Message sent:", info.response || info);
  } catch (err) {
    console.error("Error sending mail:", err);
  }
}

main();
