import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createStudent } from "../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewStudentPage({
  searchParams,
}: {
  searchParams: Promise<{
    firstName?: string;
    guardianName?: string;
    guardianPhone?: string;
    enquiryId?: string;
  }>;
}) {
  const schoolId = await requireSchoolId();
  const params = await searchParams;

  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: { sections: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-xl">
      <Link
        href="/dashboard/students"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} /> Back to students
      </Link>

      <h1 className="text-2xl font-semibold text-slate-900">New Admission</h1>
      <p className="mt-1 text-sm text-slate-500">
        Admission number is generated automatically.
      </p>

      <form action={createStudent} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        {params.enquiryId && (
          <input type="hidden" name="enquiryId" value={params.enquiryId} />
        )}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              First Name *
            </label>
            <input
              name="firstName"
              required
              defaultValue={params.firstName}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Last Name
            </label>
            <input
              name="lastName"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Date of Birth
            </label>
            <input
              name="dob"
              type="date"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Gender
            </label>
            <select
              name="gender"
              defaultValue=""
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">— Select —</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <p className="-mt-2 text-xs text-slate-400">
          Required for UDISE+ government reporting — can be added later from the student&apos;s
          profile if not available now.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Class / Section
            </label>
            <select
              name="sectionId"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">— Unassigned —</option>
              {classes.map((c) =>
                c.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {c.name} - {s.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Roll Number
            </label>
            <input
              name="rollNumber"
              type="number"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Guardian Name *
          </label>
          <input
            name="guardianName"
            required
            defaultValue={params.guardianName}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Guardian WhatsApp Number *
          </label>
          <input
            name="guardianPhone"
            required
            placeholder="+91XXXXXXXXXX"
            defaultValue={params.guardianPhone}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-slate-400">
            Used for fee reminders and attendance alerts.
          </p>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Save Admission
        </button>
      </form>
    </div>
  );
}
