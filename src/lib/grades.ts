import { prisma } from "@/lib/prisma";

// CBSE-style default bands, used until a school configures its own on the
// Grade Bands settings page. Highest minPercent first so findGrade can
// short-circuit on the first match.
const DEFAULT_BANDS = [
  { grade: "A1", minPercent: 91, maxPercent: 100 },
  { grade: "A2", minPercent: 81, maxPercent: 90.99 },
  { grade: "B1", minPercent: 71, maxPercent: 80.99 },
  { grade: "B2", minPercent: 61, maxPercent: 70.99 },
  { grade: "C1", minPercent: 51, maxPercent: 60.99 },
  { grade: "C2", minPercent: 41, maxPercent: 50.99 },
  { grade: "D", minPercent: 33, maxPercent: 40.99 },
  { grade: "E", minPercent: 0, maxPercent: 32.99 },
];

export async function getGradeBands(schoolId: string) {
  const bands = await prisma.gradeBand.findMany({
    where: { schoolId },
    orderBy: { minPercent: "desc" },
  });
  return bands.length > 0 ? bands : DEFAULT_BANDS;
}

export function gradeForPercent(
  percent: number,
  bands: { grade: string; minPercent: number; maxPercent: number }[]
) {
  const band = bands.find((b) => percent >= b.minPercent && percent <= b.maxPercent);
  return band?.grade ?? "—";
}
