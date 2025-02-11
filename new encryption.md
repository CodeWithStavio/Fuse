# Secure Communication Guide (React & React Native - Expo)

This guide provides an implementation for secure communication using **RSA encryption** for login/register requests and **AES encryption (AES-256-CBC)** for other requests.

---

## **Global Constants**

- **RSA Public Key**: Used to encrypt login and register requests (shouldn't be changed).
- **AES Key**: **Generated uniquely for each user during login** and used for encrypting/decrypting subsequent requests.
- **JWT**: Returned after login and used for authentication.

---

## **1. RSA Encryption for Login/Register Requests**

### **Installation**

Ensure you have `node-forge` installed:

```sh
npm install node-forge
```

### **Implementation**

```javascript
import forge from "node-forge";

// Public RSA Key (Shouldn't be changed)
const publicKeyPem = `-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEAuFPDgLl60odCSrg0sAYF
94nm/NKl2PYjeyAvWYfMdxA/oK48HFOdTYLBeyxaSGv2kHmHBkzIXsi0OVpQHlcT
eTmErQ02nENWSR8o6hZBdqHGl9e6MzUMZsW/jQEIiKizJ8ZkYklPjp6W3XvbFZJT
jiIdYygTTxToT8j4R9rzvBYQVsFVeLMCoabKm1U5UL4KsdrL9sSWifq8TJJLXBRg
YcUEwpZmlQMWIege7Mwxy4haR3DnsyAKz8HgCpUUAE/K16qR4nGRIYVHxMOpxh5G
0BzRp9ORWfK9XFW7k+Cv3ZPcwHsUCn5NnAk4yQyTehOWuDUAiiG4sbx2lspMXhgy
ffJrkrTH7wymFgQ7e2M2uIvCt+/HIPNFUkvrmmEkMKpA9zkhCsLoT1jIFyTu0oqv
Af7pbTibXoWvX3uVIhyWTbUWBjyZDk41ha3zC9boCLKCYN23ZBsrb2FuqVqZcai8
J+YgrQZowXBEqogtl63gnG1Mmuh5EAnD1d7+49bdNftcVgip6FPFjCC6nbuRQQGu
l3lYhOoHBXN9Xa97czlkyP3zCfta7guKxRbu+xH5oeaiwdJlMYqDMq/VpntgiQEc
2tg6KmayC7RuwrhUdj2O8ZiLHWEcf3hPpHwzzlli8jazNseYfGc4cGmRsg7uUoXG
aRn8KlIV90UKML+ZM+PX2gkCAwEAAQ==
-----END PUBLIC KEY-----`;

// Function to Encrypt Data with RSA
const encryptWithRSA = (data) => {
    const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
    const encryptedData = publicKey.encrypt(forge.util.encodeUtf8(JSON.stringify(data)), "RSA-OAEP", {
        md: forge.md.sha256.create(),
    });
    return forge.util.encode64(encryptedData);
};

// Example Usage
const aesKey = forge.util.bytesToHex(forge.random.getBytesSync(32)); // Generate AES Key
const loginData = { email: "user@example.com", password: "securepassword", aesKey };
const encryptedLoginData = encryptWithRSA(loginData);
console.log("Encrypted Login Data:", encryptedLoginData);
```

---

## **2. AES Encryption for Other Requests**

### **Installation**

Ensure you have `crypto-js` installed:

```sh
npm install crypto-js
```

### **Encryption and Decryption**

```javascript
import CryptoJS from "crypto-js";

// AES Key (Each user receives a unique AES key from login response)
const secretKey = "your-generated-aes-key-here";

// Function to Generate a Random IV
const generateIV = () => {
    return CryptoJS.lib.WordArray.random(16).toString(CryptoJS.enc.Base64);
};

// Function to Encrypt Data
const encryptBody = (body) => {
    const iv = generateIV(); // Generate a new IV
    const key = CryptoJS.enc.Hex.parse(secretKey); // Convert Key from Hex
    const ivWordArray = CryptoJS.enc.Base64.parse(iv); // Convert IV from Base64

    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(body), key, {
        iv: ivWordArray,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return {
        iv: iv,
        encryptedData: encrypted.toString(),
    };
};

// Function to Decrypt Data
const decryptBody = (encryptedBody) => {
    const key = CryptoJS.enc.Hex.parse(secretKey);
    const iv = CryptoJS.enc.Base64.parse(encryptedBody.iv);

    const decrypted = CryptoJS.AES.decrypt(encryptedBody.encryptedData, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
};
```

---

## **3. Usage in Requests**

### **Login/Register (RSA Encrypted with AES Key)**

```javascript
const response = await fetch("https://your-api.com/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ encryptedBody: encryptedLoginData }),
});
```

### **Other API Requests (AES Encrypted)**

```javascript
const response = await fetch("https://your-api.com/protected-endpoint", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwtToken}`,
    },
    body: JSON.stringify(encryptBody({ some: "data" })),
});

const responseData = await response.json();
const decryptedData = decryptBody(responseData);
console.log("Decrypted Response:", decryptedData);
```

---

## **Conclusion**

This setup ensures:

1. **Secure login/register requests** with **RSA encryption**, including the user's unique **AES key**.
2. **AES-256-CBC encryption** for other sensitive API calls.
3. **JWT authentication** for API security.

This implementation works for both **React Native (Expo) and React**. 🎯

