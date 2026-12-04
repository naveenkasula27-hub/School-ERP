import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { createStaff } from "./actions";

export default async function StaffPage() {
  const schoolId = await requireSchoolId();

  const staff = await prisma.staff.findMany({
    where: { schoolId },
    include: { user: true },
    orderBy: { id: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Staff Management</h1>
      <p className="mt-1 text-sm text-slate-500">
        Staff and admin accounts with role-based access.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <div className="col-span-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Designation</th>
                <th className="px-4 py-3 font-medium">Phone</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {s.user.name}
                    <div className="text-xs font-normal text-slate-400">{s.user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {s.user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.designation ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.phone ?? "—"}</td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                    No staff added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form action={createStaff} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 h-fit">
          <h2 className="text-sm font-semibold text-slate-900">Add Staff</h2>
          <input
            name="name"
            placeholder="Full name"
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            placeholder="Email (login)"
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="phone"
            placeholder="Phone"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="designation"
            placeholder="Designation (e.g. Class Teacher)"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            name="role"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="TEACHER">Teacher</option>
            <option value="ACCOUNTANT">Accountant</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button
            type="submit"
            className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add Staff
          </button>
          <p className="text-xs text-slate-400">
            Default password: welcome123 (ask them to change it after first login).
          </p>
        </form>
      </div>
    </div>
  );
}
