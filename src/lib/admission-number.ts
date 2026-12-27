const SKIP_WORDS = new Set(["of", "the", "and", "for"]);

/**
 * Prefix built from the school's name: "Sunrise Public School" → "SPS",
 * "St. Mary's High School" → "SMHS". Falls back to "STU" for names with no letters.
 */
export function admissionPrefixFromName(name: string): string {
  const words = name
    .split(/[^A-Za-z]+/)
    .filter((w) => w && !SKIP_WORDS.has(w.toLowerCase()))
    // Drop trailing apostrophe fragments like the "s" in "Mary's".
    .filter((w, i, all) => !(w.toLowerCase() === "s" && i > 0 && all.length > 1));

  if (words.length === 0) return "STU";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join("")
    .slice(0, 4)
    .toUpperCase();
}

/**
 * Next admission number for a school.
 * A school that already has students keeps the prefix it has been using,
 * so existing numbering never changes mid-year. The number is one more than
 * the highest number used so far, starting at 1001.
 */
export function nextAdmissionNumber(schoolName: string, existing: string[]): string {
  let prefix: string | null = null;
  let max = 1000;

  for (const value of existing) {
    const match = /^(.*?)(\d+)$/.exec(value.trim());
    if (!match) continue;
    const n = parseInt(match[2], 10);
    if (n > max) {
      max = n;
      prefix = match[1];
    }
  }

  return `${prefix ?? admissionPrefixFromName(schoolName)}${max + 1}`;
}
