import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createSubject, saveTimetable } from "./actions";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const DAY_LABEL: Record<string, string> = {
  MON: "Mon",
  TUE: "Tue",
  WED: "Wed",
  THU: "Thu",
  FRI: "Fri",
  SAT: "Sat",
};
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

export default async function TimetablePage({
  searchParams,
}: {
  searchParams: Promise<{ sectionId?: string }>;
}) {
  const schoolId = await requireSchoolId();
  const params = await searchParams;

  const [classes, subjects] = await Promise.all([
    prisma.class.findMany({
      where: { schoolId },
      include: { sections: true },
      orderBy: { name: "asc" },
    }),
    prisma.subject.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
  ]);

  const allSections = classes.flatMap((c) =>
    c.sections.map((s) => ({ ...s, className: c.name }))
  );
  const selectedSectionId = allSections.some((s) => s.id === params.sectionId)
    ? params.sectionId
    : allSections[0]?.id;

  const entries = selectedSectionId
    ? await prisma.timetableEntry.findMany({ where: { sectionId: selectedSectionId } })
    : [];

  const grid = new Map<string, { subjectId: string; teacherName: string | null }>();
  for (const e of entries) {
    grid.set(`${e.day}_${e.period}`, { subjectId: e.subjectId, teacherName: e.teacherName });
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Timetable</h1>
      <p className="mt-1 text-sm text-slate-500">
        Build the weekly class timetable, period by period.
      </p>

      <div className="mt-6 grid grid-cols-4 gap-6">
        <div className="space-y-6">
          <form method="GET" className="rounded-xl border border-slate-200 bg-white p-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Class / Section</label>
            <select
              name="sectionId"
              defaultValue={selectedSectionId}
              className="mb-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              {allSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.className} - {s.name}
                </option>
              ))}
            </select>
            <button type="submit" className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white">
              Load
            </button>
          </form>

          <form action={createSubject} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-900">Add Subject</h2>
            <input name="name" placeholder="e.g. Mathematics" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Add
            </button>
            <div className="pt-1 text-xs text-slate-500">
              {subjects.length} subject{subjects.length !== 1 ? "s" : ""}: {subjects.map((s) => s.name).join(", ") || "none yet"}
            </div>
          </form>
        </div>

        <div className="col-span-3">
          {subjects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
              Add at least one subject before building the timetable.
            </p>
          ) : (
            <form action={saveTimetable}>
              <input type="hidden" name="sectionId" value={selectedSectionId ?? ""} />
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-slate-500">Period</th>
                      {DAYS.map((d) => (
                        <th key={d} className="px-3 py-2 text-left font-medium text-slate-500">
                          {DAY_LABEL[d]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERIODS.map((p) => (
                      <tr key={p} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-medium text-slate-600">P{p}</td>
                        {DAYS.map((d) => {
                          const cell = grid.get(`${d}_${p}`);
                          return (
                            <td key={d} className="px-2 py-2">
                              <select
                                name={`subject_${d}_${p}`}
                                defaultValue={cell?.subjectId ?? ""}
                                className="mb-1 w-full rounded border border-slate-300 px-1 py-1 text-xs"
                              >
                                <option value="">—</option>
                                {subjects.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                              </select>
                              <input
                                name={`teacher_${d}_${p}`}
                                placeholder="Teacher"
                                defaultValue={cell?.teacherName ?? ""}
                                className="w-full rounded border border-slate-300 px-1 py-1 text-xs"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button type="submit" className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                Save Timetable
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
