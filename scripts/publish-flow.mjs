// Creates the parent leave Flow on a WhatsApp Business Account, uploads the JSON in
// flows/parent-leave.json, and publishes it. Prints the flow id to put in
// WHATSAPP_LEAVE_FLOW_ID (or a school's whatsappLeaveFlowId).
//
//   WABA_ID=... WHATSAPP_SYSTEM_USER_TOKEN=... node scripts/publish-flow.mjs
//
// Re-running with FLOW_ID set updates an existing flow instead of making another.
// A published flow can still be updated; Meta versions it for you.

import { readFile } from "node:fs/promises";

const GRAPH = "https://graph.facebook.com/v27.0";
const token = process.env.WHATSAPP_SYSTEM_USER_TOKEN;
const wabaId = process.env.WABA_ID;
const existing = process.env.FLOW_ID;
const publish = process.env.PUBLISH !== "false";

if (!token || (!wabaId && !existing)) {
  console.error("Set WHATSAPP_SYSTEM_USER_TOKEN and WABA_ID (or FLOW_ID to update one).");
  process.exit(1);
}

// Easy to run the example command with its placeholder still in it; say so plainly
// rather than letting Meta answer with "Cannot parse access token".
if (/[<>]/.test(token) || token.length < 40) {
  console.error("That is not a real token. Replace <paste your token> with the system user token itself.");
  console.error("It is the WHATSAPP_SYSTEM_USER_TOKEN already set on the school-erp project in Vercel.");
  process.exit(1);
}
if (!/^\d{10,20}$/.test(String(wabaId ?? existing))) {
  console.error(`That does not look like an id: ${wabaId ?? existing}`);
  process.exit(1);
}

async function graph(path, init) {
  const res = await fetch(`${GRAPH}/${path}`, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error?.error_user_msg || data.error?.message || `HTTP ${res.status}`);
  }
  return data;
}

const flowJson = await readFile(new URL("../flows/parent-leave.json", import.meta.url), "utf8");
JSON.parse(flowJson); // fail here rather than at Meta if it is malformed

let flowId = existing;
if (!flowId) {
  const created = await graph(`${wabaId}/flows`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      name: "Parent leave application",
      categories: ["OTHER"],
    }),
  });
  flowId = created.id;
  console.log("Created flow", flowId);
}

// The JSON goes up as a file upload, not as a JSON body.
const form = new FormData();
form.append("name", "flow.json");
form.append("asset_type", "FLOW_JSON");
form.append("file", new Blob([flowJson], { type: "application/json" }), "flow.json");

const upload = await graph(`${flowId}/assets`, {
  method: "POST",
  headers: { authorization: `Bearer ${token}` },
  body: form,
});

const errors = upload.validation_errors ?? [];
if (errors.length) {
  console.error("Meta rejected the flow JSON:");
  for (const e of errors) console.error(` - ${e.error_type ?? ""} ${e.message ?? JSON.stringify(e)}`);
  process.exit(1);
}
console.log("Uploaded flow JSON");

if (publish) {
  await graph(`${flowId}/publish`, { method: "POST", headers: { authorization: `Bearer ${token}` } });
  console.log("Published");
}

console.log(`\nWHATSAPP_LEAVE_FLOW_ID=${flowId}`);
