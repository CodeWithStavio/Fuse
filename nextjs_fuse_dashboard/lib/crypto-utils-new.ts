import { publicKeyPem } from "../lib/constants"
import CryptoJS from "crypto-js"
import forge from "node-forge"

export const encryptWithRSA = (data: Record<string, any>): string => {
  const publicKey = forge.pki.publicKeyFromPem(publicKeyPem)
  const encryptedData = publicKey.encrypt(forge.util.encodeUtf8(JSON.stringify(data)), "RSA-OAEP", {
    md: forge.md.sha256.create(),
  })
  return forge.util.encode64(encryptedData)
}

// Function to Generate a Random IV
const generateIV = (): string => {
  return CryptoJS.lib.WordArray.random(16).toString(CryptoJS.enc.Base64)
}

// Function to Encrypt Data with AES
export const encryptBody = (body: Record<string, any>, secretKey: string): { iv: string, encryptedData: string } => {
  const iv = generateIV()
  const key = CryptoJS.enc.Base64.parse(secretKey)
  const ivWordArray = CryptoJS.enc.Base64.parse(iv)

  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(body), key, {
    iv: ivWordArray,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })

  return {
    iv: iv,
    encryptedData: encrypted.toString(),
  }
}

// Function to Decrypt Data with AES
export const decryptBody = (encryptedBody: { iv: string, encryptedData: string }, secretKey: string): Record<string, any> => {
  const key = CryptoJS.enc.Base64.parse(secretKey)
  const iv = CryptoJS.enc.Base64.parse(encryptedBody.iv)

  const decrypted = CryptoJS.AES.decrypt(encryptedBody.encryptedData, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })

  const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
  return JSON.parse(decryptedText);
}
