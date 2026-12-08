import crypto from "crypto";

// Encrypts per-school secrets before they are stored. The key comes from AUTH_SECRET,
// so changing AUTH_SECRET means every school has to connect WhatsApp again.
function key() {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is not set.");
  return crypto.createHash("sha256").update(`whatsapp:${process.env.AUTH_SECRET}`).digest();
}

export function seal(text: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64")).join(".");
}

// Returns null when the value is missing or can no longer be read.
export function open(sealed: string | null | undefined) {
  if (!sealed) return null;
  try {
    const [iv, tag, data] = sealed.split(".").map((part) => Buffer.from(part, "base64"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
