import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { disconnectRazorpay } from "./actions";
import ConnectRazorpayForm from "./ConnectRazorpayForm";
import { CheckCircle2, Wallet } from "lucide-react";

export default async function PaymentsSettingsPage() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) {
    return <p className="text-sm text-slate-500">Only a school admin can change payment settings.</p>;
  }
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schoolId } });
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const webhookUrl = host
    ? `https://${host}/api/payments/razorpay/webhook?schoolId=${schoolId}`
    : null;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Online Fee Payments</h1>
      <p className="mt-1 text-sm text-slate-500">
        Connect your school&apos;s own Razorpay account so parents can pay fees online from the
        parent portal — money goes straight to your bank account, not through us.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        {school.razorpayKeyId ? (
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={20} />
            <div className="w-full">
              <p className="text-sm font-medium text-slate-800">Connected</p>
              <p className="mt-1 text-xs text-slate-400">Key ID: {school.razorpayKeyId}</p>
              {school.razorpayConnectedAt && (
                <p className="mt-1 text-xs text-slate-400">
                  Connected {school.razorpayConnectedAt.toLocaleString("en-IN")}
                </p>
              )}
              {!school.razorpayWebhookSecret && (
                <p className="mt-3 text-xs text-amber-600">
                  No webhook secret saved — payments made via the portal still work (verified
                  right after checkout), but if a parent closes the browser mid-payment it
                  won&apos;t be reconciled automatically. Add the webhook below to cover that.
                </p>
              )}
              <form action={disconnectRazorpay} className="mt-4">
                <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
                  Disconnect
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <Wallet className="mt-0.5 shrink-0 text-slate-400" size={20} />
            <div className="w-full">
              <p className="text-sm text-slate-600">
                Not connected yet. Get your Key ID and Key Secret from your Razorpay dashboard
                under <span className="font-medium">Settings → API Keys</span>, then paste them
                below.
              </p>
            </div>
          </div>
        )}

        <div className="mt-5">
          <ConnectRazorpayForm />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
        <p className="text-sm font-medium text-slate-800">Webhook (optional but recommended)</p>
        <p className="mt-1 text-xs text-slate-500">
          In your Razorpay dashboard, go to Settings → Webhooks → Add New Webhook, set the URL
          below, select the <span className="font-mono">payment.captured</span> and{" "}
          <span className="font-mono">payment.failed</span> events, choose your own secret, and
          paste that same secret into the form above.
        </p>
        <code className="mt-3 block break-all rounded-md bg-white px-3 py-2 text-xs text-slate-700">
          {webhookUrl ?? "Deploy to production first to get this URL."}
        </code>
      </div>
    </div>
  );
}
