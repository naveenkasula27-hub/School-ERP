"use client";

import { useState } from "react";
import { connectWhatsAppNumber } from "./actions";

// Opens Meta's Embedded Signup popup for this app and waits for the
// WA_EMBEDDED_SIGNUP postMessage event Meta sends back with the school's
// new phone_number_id and waba_id, then saves them against this school.
export default function ConnectWhatsAppButton({ signupUrl }: { signupUrl?: string }) {
  const [status, setStatus] = useState<"idle" | "connecting" | "error">("idle");

  function openSignup() {
    if (!signupUrl) return;
    setStatus("connecting");

    const popup = window.open(signupUrl, "whatsapp_signup", "width=600,height=720");

    function handleMessage(event: MessageEvent) {
      // TEMP DEBUG: log every message event so we can see exactly what
      // Meta's popup sends back, regardless of origin/shape.
      console.log("[whatsapp-signup] message event", event.origin, event.data);

      if (!event.origin.endsWith("facebook.com")) return;

      let data: Record<string, unknown>;
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        console.log("[whatsapp-signup] could not parse event.data as JSON");
        return;
      }

      if (data?.type !== "WA_EMBEDDED_SIGNUP") {
        console.log("[whatsapp-signup] ignoring non-signup message, type =", data?.type);
        return;
      }
      window.removeEventListener("message", handleMessage);

      if (data.event === "FINISH" || data.event === "FINISH_ONLY_WABA") {
        const payload = (data.data ?? {}) as { phone_number_id?: string; waba_id?: string };
        if (payload.phone_number_id && payload.waba_id) {
          connectWhatsAppNumber(payload.phone_number_id, payload.waba_id).then(() => {
            window.location.reload();
          });
        } else {
          setStatus("error");
        }
      } else {
        setStatus("idle");
      }

      popup?.close();
    }

    window.addEventListener("message", handleMessage);
  }

  return (
    <div>
      <button
        type="button"
        onClick={openSignup}
        disabled={!signupUrl || status === "connecting"}
        className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
      >
        {status === "connecting" ? "Waiting for Meta..." : "Connect WhatsApp Number"}
      </button>
      {status === "error" && (
        <p className="mt-2 text-xs text-red-600">
          Didn&apos;t receive the expected details from Meta. Please try again.
        </p>
      )}
    </div>
  );
}
