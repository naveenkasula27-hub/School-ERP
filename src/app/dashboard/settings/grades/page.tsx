import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { getGradeBands } from "@/lib/grades";
import { addGradeBand, deleteGradeBand } from "./actions";
import { Trash2 } from "lucide-react";

export default async function GradeBandsPage() {
  const schoolId = await requireSchoolId();
  if (!(await isSchoolAdmin())) {
    return <p className="text-sm text-slate-500">Only a school admin can change grade bands.</p>;
  }

  const ownBands = await prisma.gradeBand.findMany({ where: { schoolId }, orderBy: { minPercent: "desc" } });
  const effective = await getGradeBands(schoolId);
  const usingDefaults = ownBands.length === 0;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900">Grade Bands</h1>
      <p className="mt-1 text-sm text-slate-500">
        Percentage ranges used on report cards to turn marks into a letter grade.{" "}
        {usingDefaults && "Not set up yet — CBSE-style defaults are being used below."}
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500">
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium">Min %</th>
              <th className="px-4 py-3 font-medium">Max %</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {effective.map((b) => (
              <tr key={b.grade} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">{b.grade}</td>
                <td className="px-4 py-3 text-slate-600">{b.minPercent}</td>
                <td className="px-4 py-3 text-slate-600">{b.maxPercent}</td>
                <td className="px-4 py-3">
                  {"id" in b && (
                    <form action={deleteGradeBand}>
                      <input type="hidden" name="id" value={(b as { id: string }).id} />
                      <button type="submit" className="text-red-500 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={addGradeBand} className="mt-6 flex items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Grade</label>
          <input name="grade" placeholder="A1" required className="w-20 rounded-md border border-slate-300 px-2 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Min %</label>
          <input name="minPercent" type="number" step="0.01" required className="w-24 rounded-md border border-slate-300 px-2 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Max %</label>
          <input name="maxPercent" type="number" step="0.01" required className="w-24 rounded-md border border-slate-300 px-2 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          Save
        </button>
      </form>
      <p className="mt-2 text-xs text-slate-400">
        Adding your first band switches every report card from the defaults to your own bands.
      </p>
    </div>
  );
}
