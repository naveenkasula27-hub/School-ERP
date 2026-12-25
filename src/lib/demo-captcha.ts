import crypto from "crypto";

// The demo form's arithmetic check. The answer is never sent to the browser: the
// browser gets the two numbers and a signature over the expected sum, and the
// server re-derives that signature from whatever the visitor typed. Before this,
// the expected answer travelled in a hidden field and was compared to the typed
// one, so posting the same value twice passed without reading the question.
//
// This is not bot-proof. A bot that reads the page can still add two numbers. It
// stops the one-line bypass and stops a token being replayed forever; the rate
// limit on the action is what actually blunts a flood.

const TTL_MS = 30 * 60 * 1000;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not set");
  return value;
}

function sign(sum: number, expiresAt: number) {
  return crypto.createHmac("sha256", secret()).update(`${sum}.${expiresAt}`).digest("hex");
}

export function issueCaptcha() {
  const a = 1 + Math.floor(Math.random() * 8);
  const b = 1 + Math.floor(Math.random() * 8);
  const expiresAt = Date.now() + TTL_MS;
  return { a, b, token: `${expiresAt}.${sign(a + b, expiresAt)}` };
}

export function verifyCaptcha(answer: string | null | undefined, token: string | null | undefined) {
  if (!answer || !token) return false;
  if (!/^-?\d{1,4}$/.test(answer.trim())) return false;

  const cut = token.indexOf(".");
  if (cut < 1) return false;
  const expiresAt = Number(token.slice(0, cut));
  const given = token.slice(cut + 1);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  if (!/^[0-9a-f]{64}$/.test(given)) return false;

  const wanted = sign(Number(answer.trim()), expiresAt);
  return crypto.timingSafeEqual(Buffer.from(wanted, "hex"), Buffer.from(given, "hex"));
}
