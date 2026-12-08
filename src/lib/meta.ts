// Server-side calls to Meta's Graph API for WhatsApp Embedded Signup.
// https://developers.facebook.com/docs/whatsapp/embedded-signup/onboarding-customers-as-a-tech-provider

export const GRAPH = "https://graph.facebook.com/v27.0";

// A message safe to show the school admin on screen.
export class MetaError extends Error {}

async function graph(step: string, path: string, init: RequestInit = {}) {
  let res: Response;
  try {
    res = await fetch(`${GRAPH}/${path}`, { ...init, signal: AbortSignal.timeout(15000) });
  } catch {
    throw new MetaError(`${step} failed: Meta did not respond. Please try again.`);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    // Only Meta's own error text is logged and shown, never the request (it holds secrets).
    const reason: string = data.error?.error_user_msg || data.error?.message || `error ${res.status}`;
    console.error(`Meta ${step} failed:`, res.status, reason);
    throw new MetaError(`${step} failed: ${reason}`);
  }
  return data;
}

const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
const jsonPost = (token: string, body: object): RequestInit => ({
  method: "POST",
  headers: { ...bearer(token), "content-type": "application/json" },
  body: JSON.stringify(body),
});

// Swaps the one-time code from the signup popup for this school's own access token.
export async function exchangeCode(appId: string, appSecret: string, code: string): Promise<string> {
  const query = new URLSearchParams({ client_id: appId, client_secret: appSecret, code });
  const data = await graph("Signing in with Meta", `oauth/access_token?${query}`);
  if (!data.access_token) throw new MetaError("Signing in with Meta failed: no access was returned.");
  return data.access_token;
}

// Confirms the number really belongs to the account the school gave access to.
export async function findPhoneNumber(token: string, wabaId: string, phoneNumberId: string) {
  const data = await graph("Reading your WhatsApp account", `${wabaId}/phone_numbers?limit=100`, {
    headers: bearer(token),
  });
  const match = (data.data ?? []).find((n: { id: string }) => n.id === phoneNumberId);
  if (!match) throw new MetaError("That phone number is not part of your WhatsApp account.");
  return match as { id: string; display_phone_number?: string };
}

// Sends this account's incoming messages to our URL, leaving the app-wide webhook alone.
export async function subscribeWebhook(token: string, wabaId: string, url: string, verifyToken: string) {
  await graph(
    "Turning on incoming messages",
    `${wabaId}/subscribed_apps`,
    jsonPost(token, { override_callback_uri: url, verify_token: verifyToken })
  );
}

export async function unsubscribeWebhook(token: string, wabaId: string) {
  await graph("Turning off incoming messages", `${wabaId}/subscribed_apps`, {
    method: "DELETE",
    headers: bearer(token),
  });
}

export async function registerNumber(token: string, phoneNumberId: string, pin: string) {
  await graph(
    "Registering the number",
    `${phoneNumberId}/register`,
    jsonPost(token, { messaging_product: "whatsapp", pin })
  );
}
