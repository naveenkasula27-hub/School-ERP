import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createEnquiry, updateEnquiryStatus } from "./actions";
import Link from "next/link";

const statusOrder = ["NEW", "CONTACTED", "VISIT_SCHEDULED", "ADMITTED", "LOST"] as const;

const statusLabel: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  VISIT_SCHEDULED: "Visit Scheduled",
  ADMITTED: "Admitted",
  LOST: "Lost",
};

const sourceLabel: Record<string, string> = {
  WEBSITE: "Website",
  WHATSAPP: "WhatsApp",
  WALK_IN: "Walk-in",
  REFERRAL: "Referral",
  PHONE: "Phone",
  OTHER: "Other",
};

export default async function EnquiriesPage() {
  const schoolId = await requireSchoolId();

  const enquiries = await prisma.enquiry.findMany({
    where: { schoolId },
    orderBy: { createdAt: "desc" },
  });

  const bySource = enquiries.reduce<Record<string, number>>((acc, e) => {
    acc[e.source] = (acc[e.source] ?? 0) + 1;
    return acc;
  }, {});

  const admitted = enquiries.filter((e) => e.status === "ADMITTED").length;
  const conversionRate =
    enquiries.length > 0 ? Math.round((admitted / enquiries.length) * 100) : 0;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Admission Enquiries (CRM)</h1>
      <p className="mt-1 text-sm text-slate-500">
        Every enquiry — website, WhatsApp, walk-in or referral — tracked from first contact to admission.
      </p>

      <div className="mt-6 grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Total Enquiries</div>
          <div className="text-xl font-semibold text-slate-900">{enquiries.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Admitted</div>
          <div className="text-xl font-semibold text-green-600">{admitted}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Conversion Rate</div>
          <div className="text-xl font-semibold text-blue-600">{conversionRate}%</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">Top Source</div>
          <div className="text-xl font-semibold text-slate-900">
            {Object.entries(bySource).sort((a, b) => b[1] - a[1])[0]?.[0]
              ? sourceLabel[Object.entries(bySource).sort((a, b) => b[1] - a[1])[0][0]]
              : "—"}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-6">
        <form action={createEnquiry} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Add Enquiry</h2>
          <input name="childName" placeholder="Child's name" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="guardianName" placeholder="Parent/Guardian name" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="phone" placeholder="WhatsApp number" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="interestedClass" placeholder="Interested class (e.g. Class 6)" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <select name="source" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="WEBSITE">Website</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="WALK_IN">Walk-in</option>
            <option value="REFERRAL">Referral</option>
            <option value="PHONE">Phone</option>
            <option value="OTHER">Other</option>
          </select>
          <textarea name="notes" placeholder="Notes" rows={2} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Add Enquiry
          </button>
        </form>

        <div className="col-span-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Child</th>
                <th className="px-4 py-3 font-medium">Class</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {e.childName}
                    <div className="text-xs font-normal text-slate-400">
                      {e.guardianName} · {e.phone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{e.interestedClass ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{sourceLabel[e.source]}</td>
                  <td className="px-4 py-3">
                    <form action={updateEnquiryStatus}>
                      <input type="hidden" name="id" value={e.id} />
                      <select
                        name="status"
                        defaultValue={e.status}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                      >
                        {statusOrder.map((s) => (
                          <option key={s} value={s}>
                            {statusLabel[s]}
                          </option>
                        ))}
                      </select>{" "}
                      <button type="submit" className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white">
                        Update
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    {e.status !== "ADMITTED" && (
                      <Link
                        href={`/dashboard/students/new?guardianName=${encodeURIComponent(e.guardianName)}&guardianPhone=${encodeURIComponent(e.phone)}&firstName=${encodeURIComponent(e.childName)}&enquiryId=${e.id}`}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        Convert →
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
              {enquiries.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No enquiries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
