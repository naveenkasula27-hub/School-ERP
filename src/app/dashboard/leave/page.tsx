import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { countDays, dayRange, reasonLabel } from "@/lib/leave";
import { decideLeave, markLeaveOnRegister } from "./actions";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default async function LeavePage() {
  const schoolId = await requireSchoolId();

  const applications = await prisma.leaveApplication.findMany({
    where: { schoolId },
    include: {
      student: {
        select: {
          firstName: true,
          lastName: true,
          section: { select: { name: true, class: { select: { name: true } } } },
        },
      },
    },
    orderBy: [{ status: "asc" }, { fromDate: "asc" }],
    take: 200,
  });

  const pending = applications.filter((a) => a.status === "PENDING");
  const decided = applications.filter((a) => a.status !== "PENDING");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Leave Applications</h1>
      <p className="mt-1 text-sm text-slate-500">
        Parents apply from inside WhatsApp, without an app or a phone call. Approving or
        rejecting sends them a WhatsApp message on the same thread.
      </p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
          Waiting for you ({pending.length})
        </h2>

        {pending.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
            Nothing waiting. New applications appear here the moment a parent sends one.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {pending.map((a) => (
              <li
                key={a.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-900">
                      {[a.student.firstName, a.student.lastName].filter(Boolean).join(" ")}
                      {a.student.section && (
                        <span className="ml-2 text-sm font-normal text-slate-500">
                          Class {a.student.section.class.name} {a.student.section.name}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {dayRange(a.fromDate, a.toDate)}
                      <span className="text-slate-400"> &middot; </span>
                      {countDays(a.fromDate, a.toDate)}{" "}
                      {countDays(a.fromDate, a.toDate) === 1 ? "day" : "days"}
                      <span className="text-slate-400"> &middot; </span>
                      {reasonLabel(a.reason)}
                    </p>
                    {a.note && (
                      <p className="mt-2 max-w-xl rounded-md bg-slate-50 p-3 text-sm text-slate-700">
                        &ldquo;{a.note}&rdquo;
                      </p>
                    )}
                    <p className="mt-2 text-xs text-slate-400">
                      Sent from {a.appliedFrom} on{" "}
                      {a.createdAt.toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <form action={decideLeave}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="decision" value="APPROVED" />
                      <button
                        type="submit"
                        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                    </form>
                    <form action={decideLeave}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="decision" value="REJECTED" />
                      <button
                        type="submit"
                        className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {decided.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Already decided
          </h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Dates</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Register</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {decided.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 text-slate-900">
                      {[a.student.firstName, a.student.lastName].filter(Boolean).join(" ")}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {dayRange(a.fromDate, a.toDate)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{reasonLabel(a.reason)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLE[a.status]}`}
                      >
                        {a.status.charAt(0) + a.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {a.status === "APPROVED" ? (
                        <form action={markLeaveOnRegister}>
                          <input type="hidden" name="id" value={a.id} />
                          <button
                            type="submit"
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                          >
                            Mark on register
                          </button>
                        </form>
                      ) : (
                        <span className="text-slate-300">&mdash;</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
