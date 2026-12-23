import { prisma } from "@/lib/prisma";
import { requireSchoolId } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buildReportCard } from "@/lib/report-card";
import ReportCard from "@/components/ReportCard";
import { ArrowLeft } from "lucide-react";

export default async function StaffReportCardPage({
  params,
}: {
  params: Promise<{ id: string; studentId: string }>;
}) {
  const schoolId = await requireSchoolId();
  const { id: examTermId, studentId } = await params;

  const [school, data] = await Promise.all([
    prisma.school.findUniqueOrThrow({ where: { id: schoolId } }),
    buildReportCard(schoolId, examTermId, studentId),
  ]);
  if (!data) notFound();

  return (
    <div>
      <Link
        href={`/dashboard/exams/${examTermId}/report-cards?sectionId=${data.student.sectionId ?? ""}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 print:hidden"
      >
        <ArrowLeft size={14} /> Back
      </Link>
      <ReportCard data={data} schoolName={school.name} />
    </div>
  );
}
