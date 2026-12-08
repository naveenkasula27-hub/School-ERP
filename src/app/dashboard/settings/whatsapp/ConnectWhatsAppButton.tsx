"use client";

import { useEffect, useRef, useState } from "react";
import { connectWhatsAppNumber } from "./actions";

declare global {
  interface Window {
    FB?: {
      init: (opts: Record<string, unknown>) => void;
      login: (
        callback: (response: { authResponse?: { code?: string } }) => void,
        opts: Record<string, unknown>
      ) => void;
    };
    fbAsyncInit?: () => void;
  }
}

// Loads Meta's JS SDK and uses FB.login with the WhatsApp Embedded Signup
// config (not a plain window.open link — only the SDK popup actually sends
// back the WA_EMBEDDED_SIGNUP postMessage event with phone_number_id/waba_id).
export default function ConnectWhatsAppButton({
  appId,
  configId,
}: {
  appId?: string;
  configId?: string;
}) {
  const [status, setStatus] = useState<"idle" | "connecting" | "error">("idle");
  const sdkReady = useRef(false);

  useEffect(() => {
    if (!appId || window.FB) {
      if (window.FB) sdkReady.current = true;
      return;
    }

    window.fbAsyncInit = function () {
      window.FB!.init({ appId, autoLogAppEvents: true, xfbml: true, version: "v21.0" });
      sdkReady.current = true;
    };

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, [appId]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (!event.origin.endsWith("facebook.com")) return;

      let data: Record<string, unknown>;
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }

      if (data?.type !== "WA_EMBEDDED_SIGNUP") return;

      if (data.event === "FINISH" || data.event === "FINISH_ONLY_WABA") {
        const payload = (data.data ?? {}) as { phone_number_id?: string; waba_id?: string };
        if (payload.phone_number_id && payload.waba_id) {
          connectWhatsAppNumber(payload.phone_number_id, payload.waba_id).then(() => {
            window.location.reload();
          });
        } else {
          setStatus("error");
        }
      } else if (data.event === "CANCEL") {
        setStatus("idle");
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  function openSignup() {
    if (!appId || !configId || !window.FB) return;
    setStatus("connecting");

    window.FB.login(
      () => {
        // The actual phone_number_id/waba_id arrive via the message-event
        // listener above, not this callback — this just fires when the
        // popup closes either way.
      },
      {
        config_id: configId,
        response_type: "code",
        override_default_response_type: true,
        extras: { sessionInfoVersion: "3" },
      }
    );
  }

  const disabled = !appId || !configId || status === "connecting";

  return (
    <div>
      <button
        type="button"
        onClick={openSignup}
        disabled={disabled}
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
