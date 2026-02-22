import crypto from "crypto-js";

export function encryptMessage(message: string, key: string) {
  return crypto.AES.encrypt(message, key).toString();
}

export function decryptMessage(cipher: string, key: string) {
  return crypto.AES.decrypt(cipher, key).toString(crypto.enc.Utf8);
}