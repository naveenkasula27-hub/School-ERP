import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { issueCertificate } from "./actions";

export default async function CertificatesPage() {
  const schoolId = await requireSchoolId();

  const [students, certificates] = await Promise.all([
    prisma.student.findMany({ where: { schoolId }, orderBy: { firstName: "asc" } }),
    prisma.certificate.findMany({
      where: { schoolId },
      include: { student: true },
      orderBy: { issuedAt: "desc" },
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Certificates & Documents</h1>
      <p className="mt-1 text-sm text-slate-500">
        Issue bonafide, transfer and character certificates instantly.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <form action={issueCertificate} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Issue Certificate</h2>
          <select name="studentId" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName} ({s.admissionNumber})
              </option>
            ))}
          </select>
          <select name="type" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="BONAFIDE">Bonafide Certificate</option>
            <option value="TRANSFER">Transfer Certificate</option>
            <option value="CHARACTER">Character Certificate</option>
          </select>
          <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Issue
          </button>
        </form>

        <div className="col-span-2 space-y-3">
          {certificates.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  {c.type.replace("_", " ")} — {c.student.firstName} {c.student.lastName}
                </span>
                <span className="text-xs text-slate-400">
                  {c.issuedAt.toLocaleDateString("en-IN")}
                </span>
              </div>
              <p className="text-sm text-slate-600">{c.content}</p>
            </div>
          ))}
          {certificates.length === 0 && (
            <p className="text-sm text-slate-400">No certificates issued yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
