import { prisma } from "@/lib/prisma";
import { isSchoolAdmin, requireSchoolId } from "@/lib/session";
import { AddStaffForm } from "./AddStaffForm";

export default async function StaffPage() {
  const schoolId = await requireSchoolId();
  const canAddStaff = await isSchoolAdmin();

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

        {canAddStaff ? (
          <AddStaffForm />
        ) : (
          <p className="h-fit rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Only a school admin can add staff accounts.
          </p>
        )}
      </div>
    </div>
  );
}
