"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [status, setStatus] = useState<"idle" | "connecting">("idle");
  const [error, setError] = useState("");
  const sdkReady = useRef(false);
  // The code and the ids arrive separately, in either order.
  const signup = useRef<{ code?: string; phoneNumberId?: string; wabaId?: string }>({});

  // Both helpers are held by the message listener below, which subscribes once. As plain
  // function declarations they were new objects on every render, so listing them as that
  // effect's dependencies would have re-subscribed it on every render — including the ones
  // these very helpers cause, while Meta's popup is open and about to post back. They read
  // no props and no state (signup is a ref, setState identity is stable), so pinning them
  // with useCallback is behaviour-identical and lets the dependency be stated honestly.
  const fail = useCallback((message: string) => {
    setError(message);
    setStatus("idle");
  }, []);

  const finishIfReady = useCallback(async () => {
    const { code, phoneNumberId, wabaId } = signup.current;
    if (!code || !phoneNumberId || !wabaId) return;
    signup.current = {};
    try {
      const result = await connectWhatsAppNumber({ code, phoneNumberId, wabaId });
      if (result.error) fail(result.error);
      else window.location.reload();
    } catch {
      fail("Something went wrong while connecting. Please try again.");
    }
  }, [fail]);

  useEffect(() => {
    if (!appId || window.FB) {
      if (window.FB) sdkReady.current = true;
      return;
    }

    window.fbAsyncInit = function () {
      window.FB!.init({ appId, autoLogAppEvents: true, xfbml: true, version: "v27.0" });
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
      if (!/^https:\/\/([a-z0-9-]+\.)*facebook\.com$/.test(event.origin)) return;

      let data: { type?: string; event?: string; data?: Record<string, string> };
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }

      if (data?.type !== "WA_EMBEDDED_SIGNUP") return;
      const details = data.data ?? {};

      if (data.event?.startsWith("FINISH")) {
        if (!details.phone_number_id || !details.waba_id) {
          fail("No phone number was added. Please connect again and choose a number.");
          return;
        }
        signup.current.phoneNumberId = details.phone_number_id;
        signup.current.wabaId = details.waba_id;
        finishIfReady();
      } else if (data.event === "ERROR" || details.error_message) {
        fail(details.error_message || "Meta reported an error. Please try again.");
      } else if (data.event === "CANCEL") {
        setStatus("idle");
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [fail, finishIfReady]);

  function openSignup() {
    if (!appId || !configId) return;
    if (!window.FB) {
      setError("Meta's sign-in is still loading or is blocked by the browser. Try again.");
      return;
    }
    setError("");
    setStatus("connecting");
    signup.current = {};

    window.FB.login(
      (response) => {
        const code = response.authResponse?.code;
        if (!code) {
          setStatus("idle");
          return;
        }
        signup.current.code = code;
        finishIfReady();
      },
      {
        config_id: configId,
        response_type: "code",
        override_default_response_type: true,
        extras: { setup: {}, sessionInfoVersion: "3" },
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
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
