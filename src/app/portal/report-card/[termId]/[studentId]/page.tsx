import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { buildReportCard } from "@/lib/report-card";
import ReportCard from "@/components/ReportCard";
import { ArrowLeft } from "lucide-react";

export default async function ParentReportCardPage({
  params,
}: {
  params: Promise<{ termId: string; studentId: string }>;
}) {
  const session = await auth();
  const phone = session?.user?.phone;
  const schoolId = session?.user?.schoolId;
  if (!phone || !schoolId) redirect("/portal/login");

  const { termId, studentId } = await params;

  // Only a published term, and only for one of this parent's own children.
  const [school, term, student] = await Promise.all([
    prisma.school.findUniqueOrThrow({ where: { id: schoolId } }),
    prisma.examTerm.findFirst({ where: { id: termId, schoolId, published: true } }),
    prisma.student.findFirst({ where: { id: studentId, schoolId, guardianPhone: phone } }),
  ]);
  if (!term || !student) notFound();

  const data = await buildReportCard(schoolId, termId, studentId);
  if (!data) notFound();

  return (
    <div>
      <Link
        href="/portal"
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 print:hidden"
      >
        <ArrowLeft size={14} /> Back
      </Link>
      <ReportCard data={data} schoolName={school.name} />
    </div>
  );
}
