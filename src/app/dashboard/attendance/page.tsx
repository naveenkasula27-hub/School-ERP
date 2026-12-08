import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { markAttendance } from "./actions";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ sectionId?: string; date?: string }>;
}) {
  const schoolId = await requireSchoolId();
  const params = await searchParams;

  const classes = await prisma.class.findMany({
    where: { schoolId },
    include: { sections: true },
    orderBy: { name: "asc" },
  });

  const allSections = classes.flatMap((c) =>
    c.sections.map((s) => ({ ...s, className: c.name }))
  );

  const selectedSectionId = allSections.some((s) => s.id === params.sectionId)
    ? params.sectionId
    : allSections[0]?.id;
  const selectedDate = params.date || new Date().toISOString().slice(0, 10);

  const students = selectedSectionId
    ? await prisma.student.findMany({
        where: { sectionId: selectedSectionId, status: "ACTIVE" },
        orderBy: { rollNumber: "asc" },
      })
    : [];

  const existingRecord = selectedSectionId
    ? await prisma.attendanceRecord.findUnique({
        where: {
          sectionId_date: {
            sectionId: selectedSectionId,
            date: new Date(selectedDate),
          },
        },
        include: { entries: true },
      })
    : null;

  const existingStatus = new Map(
    existingRecord?.entries.map((e) => [e.studentId, e.status]) ?? []
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Attendance</h1>
      <p className="mt-1 text-sm text-slate-500">
        Mark attendance by class. Parents of absent students get a WhatsApp alert automatically.
      </p>

      <form method="GET" className="mt-6 flex items-end gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Class / Section
          </label>
          <select
            name="sectionId"
            defaultValue={selectedSectionId}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {allSections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.className} - {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
          <input
            type="date"
            name="date"
            defaultValue={selectedDate}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Load
        </button>
      </form>

      {existingRecord && (
        <p className="mt-3 text-xs text-amber-600">
          Attendance for this date is already recorded — saving again will update it.
        </p>
      )}

      <form action={markAttendance} className="mt-6">
        <input type="hidden" name="sectionId" value={selectedSectionId ?? ""} />
        <input type="hidden" name="date" value={selectedDate} />

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Roll No.</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const current = existingStatus.get(s.id) ?? "PRESENT";
                return (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 text-slate-600">{s.rollNumber ?? "—"}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {s.firstName} {s.lastName}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        name={`status_${s.id}`}
                        defaultValue={current}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                        <option value="LATE">Late</option>
                        <option value="HALF_DAY">Half Day</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                    No students in this section.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {students.length > 0 && (
          <button
            type="submit"
            className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Save Attendance
          </button>
        )}
      </form>
    </div>
  );
}
