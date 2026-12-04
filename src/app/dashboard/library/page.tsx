import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { addBook, issueBook, returnBook } from "./actions";

export default async function LibraryPage() {
  const schoolId = await requireSchoolId();

  const [books, activeIssues, students] = await Promise.all([
    prisma.book.findMany({ where: { schoolId }, orderBy: { title: "asc" } }),
    prisma.bookIssue.findMany({
      where: { book: { schoolId }, returnedAt: null },
      include: { book: true, student: true },
      orderBy: { dueDate: "asc" },
    }),
    prisma.student.findMany({
      where: { schoolId, status: "ACTIVE" },
      orderBy: { firstName: "asc" },
    }),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Library</h1>
      <p className="mt-1 text-sm text-slate-500">
        Book catalog, issue/return tracking, and overdue visibility.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-6">
        <div className="space-y-6">
          <form action={addBook} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Add Book</h2>
            <input name="title" placeholder="Title" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input name="author" placeholder="Author" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input name="isbn" placeholder="ISBN (optional)" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input name="totalCopies" type="number" min={1} defaultValue={1} placeholder="Copies" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Add Book
            </button>
          </form>

          <form action={issueBook} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Issue Book</h2>
            <select name="bookId" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select book</option>
              {books.map((b) => (
                <option key={b.id} value={b.id} disabled={b.availableCopies < 1}>
                  {b.title} ({b.availableCopies}/{b.totalCopies} available)
                </option>
              ))}
            </select>
            <select name="studentId" required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.admissionNumber})
                </option>
              ))}
            </select>
            <button type="submit" className="w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white">
              Issue (14-day due)
            </button>
          </form>
        </div>

        <div className="col-span-2 space-y-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
              Catalog ({books.length})
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-slate-500">
                  <th className="px-4 py-2 font-medium">Title</th>
                  <th className="px-4 py-2 font-medium">Author</th>
                  <th className="px-4 py-2 font-medium">Available</th>
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-4 py-2 font-medium text-slate-800">{b.title}</td>
                    <td className="px-4 py-2 text-slate-600">{b.author ?? "—"}</td>
                    <td className="px-4 py-2 text-slate-600">
                      {b.availableCopies}/{b.totalCopies}
                    </td>
                  </tr>
                ))}
                {books.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                      No books in the catalog yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
              Currently Issued ({activeIssues.length})
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-slate-500">
                  <th className="px-4 py-2 font-medium">Book</th>
                  <th className="px-4 py-2 font-medium">Student</th>
                  <th className="px-4 py-2 font-medium">Due</th>
                  <th className="px-4 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {activeIssues.map((issue) => {
                  const overdue = issue.dueDate < today;
                  return (
                    <tr key={issue.id} className="border-t border-slate-100">
                      <td className="px-4 py-2 text-slate-800">{issue.book.title}</td>
                      <td className="px-4 py-2 text-slate-600">
                        {issue.student.firstName} {issue.student.lastName}
                      </td>
                      <td className="px-4 py-2">
                        <span className={overdue ? "font-medium text-red-600" : "text-slate-600"}>
                          {issue.dueDate.toLocaleDateString("en-IN")}
                          {overdue ? " (overdue)" : ""}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <form action={returnBook}>
                          <input type="hidden" name="issueId" value={issue.id} />
                          <button type="submit" className="rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100">
                            Mark Returned
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
                {activeIssues.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      No books currently issued.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
