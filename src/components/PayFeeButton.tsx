"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wallet } from "lucide-react";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadCheckoutScript() {
  return new Promise<void>((resolve, reject) => {
    if (document.getElementById("razorpay-checkout-js")) return resolve();
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the payment widget."));
    document.body.appendChild(script);
  });
}

export default function PayFeeButton({
  studentId,
  studentName,
  schoolName,
}: {
  studentId: string;
  studentName: string;
  schoolName: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setPending(true);
    setError(null);
    try {
      await loadCheckoutScript();

      const orderRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order.error ?? "Could not start the payment.");

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        name: schoolName,
        description: `Fee payment for ${studentName}`,
        order_id: order.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ feePaymentId: order.feePaymentId, ...response }),
          });
          if (!verifyRes.ok) {
            setError("Payment went through but could not be confirmed. Contact the school office.");
            return;
          }
          router.refresh();
        },
        modal: {
          ondismiss: () => setPending(false),
        },
      });
      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        onClick={pay}
        disabled={pending}
        className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? <Loader2 size={12} className="animate-spin" /> : <Wallet size={12} />}
        Pay Now
      </button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
