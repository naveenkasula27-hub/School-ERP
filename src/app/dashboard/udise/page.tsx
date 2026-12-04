import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { updateUdiseCode } from "./actions";
import { Download } from "lucide-react";

export default async function UdisePage() {
  const schoolId = await requireSchoolId();

  const [school, studentCount, missingDob, missingGender] = await Promise.all([
    prisma.school.findUniqueOrThrow({ where: { id: schoolId } }),
    prisma.student.count({ where: { schoolId, status: "ACTIVE" } }),
    prisma.student.count({ where: { schoolId, status: "ACTIVE", dob: null } }),
    prisma.student.count({ where: { schoolId, status: "ACTIVE", gender: null } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">UDISE+ Compliance</h1>
      <p className="mt-1 text-sm text-slate-500">
        Export student data in the format required for India&apos;s government UDISE+ reporting —
        no manual re-entry at inspection time.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <form action={updateUdiseCode} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">School UDISE Code</h2>
          <input
            name="udiseCode"
            placeholder="e.g. 36130100123"
            defaultValue={school.udiseCode ?? ""}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Save
          </button>
          <p className="text-xs text-slate-400">
            The 11-digit code assigned to your school by the government. Printed on all UDISE+ submissions.
          </p>
        </form>

        <div className="col-span-2 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Student Data Export</div>
                <div className="mt-1 text-sm text-slate-500">
                  {studentCount} active students ready for export.
                </div>
              </div>
              <a
                href="/api/udise-export"
                className="flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                <Download size={16} /> Download CSV
              </a>
            </div>

            {(missingDob > 0 || missingGender > 0) && (
              <div className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-700">
                {missingDob > 0 && (
                  <div>⚠ {missingDob} student(s) missing Date of Birth.</div>
                )}
                {missingGender > 0 && (
                  <div>⚠ {missingGender} student(s) missing Gender.</div>
                )}
                <div className="mt-1 text-xs">
                  UDISE+ requires these fields — fill them in on each student&apos;s profile before final submission.
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <h2 className="mb-2 text-sm font-semibold text-slate-900">What gets exported</h2>
            <p>
              Admission number, student name, gender, date of birth, class, section, guardian
              name &amp; phone, address, admission date and status — matching the fields the
              UDISE+ portal asks schools to upload every academic year.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
