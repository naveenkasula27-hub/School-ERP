import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000;

export type Limit = { key: string; max: number };

export function clientIp(headers: Headers) {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

// Counts one attempt against every limit. Returns null when any limit is used up,
// otherwise the ids to pass to releaseAttempt() if the attempt turns out to be genuine.
// The row is written before counting, so parallel requests cannot slip past the limit.
export async function takeAttempt(limits: Limit[]) {
  const since = new Date(Date.now() - WINDOW_MS);
  const ids: string[] = [];

  for (const { key, max } of limits) {
    const row = await prisma.authAttempt.create({ data: { key } });
    ids.push(row.id);

    const used = await prisma.authAttempt.count({ where: { key, createdAt: { gt: since } } });
    if (used > max) {
      // Blocked tries are not kept, so the lock ends 15 minutes after the real attempts.
      await releaseAttempt(ids);
      return null;
    }
    await prisma.authAttempt.deleteMany({ where: { key, createdAt: { lte: since } } });
  }

  return ids;
}

export async function releaseAttempt(ids: string[]) {
  await prisma.authAttempt.deleteMany({ where: { id: { in: ids } } });
}
