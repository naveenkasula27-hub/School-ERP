import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createHomework } from "./actions";

export default async function HomeworkPage() {
  const schoolId = await requireSchoolId();

  const [classes, subjects, homework] = await Promise.all([
    prisma.class.findMany({
      where: { schoolId },
      include: { sections: true },
      orderBy: { name: "asc" },
    }),
    prisma.subject.findMany({ where: { schoolId }, orderBy: { name: "asc" } }),
    prisma.homework.findMany({
      where: { section: { class: { schoolId } } },
      include: { section: { include: { class: true } }, subject: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const allSections = classes.flatMap((c) =>
    c.sections.map((s) => ({ ...s, className: c.name }))
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Homework & Assignments</h1>
      <p className="mt-1 text-sm text-slate-500">
        Assign homework once — every parent in the section gets it on WhatsApp instantly.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <form action={createHomework} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Assign Homework</h2>
          <select name="sectionId" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select class/section</option>
            {allSections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.className} - {s.name}
              </option>
            ))}
          </select>
          <select name="subjectId" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input name="title" placeholder="Homework title" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <textarea name="description" placeholder="Details (optional)" rows={2} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Due date</label>
            <input name="dueDate" type="date" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Assign & Notify Parents
          </button>
          {subjects.length === 0 && (
            <p className="text-xs text-amber-600">Add a subject on the Timetable page first.</p>
          )}
        </form>

        <div className="col-span-2 space-y-2">
          {homework.map((h) => (
            <div key={h.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">{h.title}</span>
                <span className="text-xs text-slate-400">
                  Due {h.dueDate.toLocaleDateString("en-IN")}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {h.subject.name} · {h.section.class.name}-{h.section.name}
              </div>
              {h.description && <p className="mt-2 text-sm text-slate-600">{h.description}</p>}
            </div>
          ))}
          {homework.length === 0 && (
            <p className="text-sm text-slate-400">No homework assigned yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
