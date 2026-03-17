import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  timingSafeEqual,
  createHmac,
} from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY ?? "";

/**
 * Cifra un string con AES-256-CBC.
 * Retorna "ivHex:ciphertextHex"
 */
export function encrypt(plaintext: string): string {
  if (!ENCRYPTION_KEY) throw new Error("ENCRYPTION_KEY no está configurada");
  const key = Buffer.from(ENCRYPTION_KEY, "hex");
  const iv = randomBytes(16);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

/**
 * Descifra un string cifrado con encrypt().
 */
export function decrypt(ciphertext: string): string {
  if (!ENCRYPTION_KEY) throw new Error("ENCRYPTION_KEY no está configurada");
  const [ivHex, encHex] = ciphertext.split(":");
  const key = Buffer.from(ENCRYPTION_KEY, "hex");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = createDecipheriv("aes-256-cbc", key, iv);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/**
 * Verifica la firma HMAC-SHA256 de Meta Cloud API.
 * header: "sha256=<hex>"
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string
): boolean {
  const appSecret = process.env.META_APP_SECRET ?? "";
  const expected =
    "sha256=" +
    createHmac("sha256", appSecret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(
      Buffer.from(signatureHeader),
      Buffer.from(expected)
    );
  } catch {
    return false;
  }
}

/**
 * Verifica la firma HMAC-SHA256 de Onvo Pay.
 */
export function verifyOnvoSignature(
  rawBody: string,
  signatureHeader: string
): boolean {
  const secret = process.env.ONVO_WEBHOOK_SECRET ?? "";
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(
      Buffer.from(signatureHeader),
      Buffer.from(expected)
    );
  } catch {
    return false;
  }
}
