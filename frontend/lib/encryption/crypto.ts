import crypto from "crypto-js";

// Hash email → seed
export function hashEmail(email: string): string {
  return crypto.SHA256(email).toString();
}

// Encryption simple AES (pour messages)
export function encryptData(data: string, key: string): string {
  return crypto.AES.encrypt(data, key).toString();
}

export function decryptData(cipher: string, key: string): string {
  const bytes = crypto.AES.decrypt(cipher, key);
  return bytes.toString(crypto.enc.Utf8);
}