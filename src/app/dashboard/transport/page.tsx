import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createRoute, assignStudentToRoute } from "./actions";

export default async function TransportPage() {
  const schoolId = await requireSchoolId();

  const [routes, students] = await Promise.all([
    prisma.transportRoute.findMany({
      where: { schoolId },
      include: { students: true },
      orderBy: { name: "asc" },
    }),
    prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      include: { section: { include: { class: true } } },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Transport</h1>
      <p className="mt-1 text-sm text-slate-500">
        Routes, vehicles and student pickup assignments. Transport fee is billed per route.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <form action={createRoute} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Add Route</h2>
          <input name="name" placeholder="Route name (e.g. Route 1 - Kukatpally)" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="vehicleNumber" placeholder="Vehicle number" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="driverName" placeholder="Driver name" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="driverPhone" placeholder="Driver phone" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input name="feeAmount" type="number" placeholder="Monthly fee (₹)" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Add Route
          </button>
        </form>

        <div className="col-span-2 space-y-4">
          {routes.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-slate-900">{r.name}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    {r.vehicleNumber ?? "No vehicle set"}
                  </span>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  ₹{r.feeAmount.toLocaleString("en-IN")}/mo
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Driver: {r.driverName ?? "—"} {r.driverPhone ? `(${r.driverPhone})` : ""}
              </div>
              <div className="mt-2 text-xs text-slate-600">
                {r.students.length} student{r.students.length !== 1 ? "s" : ""} assigned
              </div>
            </div>
          ))}
          {routes.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
              No routes yet. Add one on the left.
            </p>
          )}

          {routes.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-slate-500">
                    <th className="px-4 py-3 font-medium">Student</th>
                    <th className="px-4 py-3 font-medium">Class</th>
                    <th className="px-4 py-3 font-medium">Route</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-t border-slate-100">
                      <td className="px-4 py-3 text-slate-800">
                        {s.firstName} {s.lastName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {s.section ? `${s.section.class.name}-${s.section.name}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <form action={assignStudentToRoute} className="flex items-center gap-2">
                          <input type="hidden" name="studentId" value={s.id} />
                          <select name="routeId" defaultValue={s.routeId ?? ""} className="rounded-md border border-slate-300 px-2 py-1 text-xs">
                            <option value="">Not assigned</option>
                            {routes.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white">
                            Save
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
