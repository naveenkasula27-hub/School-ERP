import type { buildReportCard } from "@/lib/report-card";

export default function ReportCard({
  data,
  schoolName,
}: {
  data: NonNullable<Awaited<ReturnType<typeof buildReportCard>>>;
  schoolName: string;
}) {
  const { examTerm, student, subjects, totalObtained, totalMax, percent, grade, rank, totalInSection } = data;

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 print:border-0 print:shadow-none">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">{schoolName}</h1>
        <p className="mt-1 text-sm text-slate-500">Report Card — {examTerm.name}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 border-y border-slate-200 py-4 text-sm">
        <div>
          <span className="text-slate-500">Student: </span>
          <span className="font-medium text-slate-900">
            {student.firstName} {student.lastName}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Admission No: </span>
          <span className="font-medium text-slate-900">{student.admissionNumber}</span>
        </div>
        <div>
          <span className="text-slate-500">Class: </span>
          <span className="font-medium text-slate-900">
            {student.section ? `${student.section.class.name}-${student.section.name}` : "—"}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Rank: </span>
          <span className="font-medium text-slate-900">
            {rank ? `${rank} of ${totalInSection}` : "—"}
          </span>
        </div>
      </div>

      <table className="mt-6 w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500">
            <th className="py-2 font-medium">Subject</th>
            <th className="py-2 font-medium">Marks Obtained</th>
            <th className="py-2 font-medium">Max Marks</th>
            <th className="py-2 font-medium">Grade</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((s) => (
            <tr key={s.subject} className="border-b border-slate-50">
              <td className="py-2 text-slate-800">{s.subject}</td>
              <td className="py-2 text-slate-600">{s.marksObtained}</td>
              <td className="py-2 text-slate-600">{s.maxMarks}</td>
              <td className="py-2 font-medium text-slate-800">{s.grade}</td>
            </tr>
          ))}
          {subjects.length === 0 && (
            <tr>
              <td colSpan={4} className="py-6 text-center text-slate-400">
                No marks entered yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-6 grid grid-cols-3 gap-4 rounded-lg bg-slate-50 p-4 text-center">
        <div>
          <div className="text-xs text-slate-500">Total</div>
          <div className="text-lg font-semibold text-slate-900">
            {totalObtained} / {totalMax}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Percentage</div>
          <div className="text-lg font-semibold text-slate-900">{percent.toFixed(1)}%</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Overall Grade</div>
          <div className="text-lg font-semibold text-slate-900">{grade}</div>
        </div>
      </div>
    </div>
  );
}
