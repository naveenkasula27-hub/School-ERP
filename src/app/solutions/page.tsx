import Link from "next/link";
import {
  Users,
  CalendarCheck,
  MessageCircle,
  CalendarDays,
  Wallet,
  CalendarX,
  ShieldCheck,
  FileCheck2,
  Briefcase,
  Smartphone,
  ArrowRight,
  Send,
  X,
  Check,
  Mail,
  PhoneCall,
  GraduationCap,
} from "lucide-react";

// See the note in src/app/page.tsx: the marketing pages here point at the product page
// on unitywebworks.com until the School ERP has its own domain.
export const metadata = {
  title: "Solutions — what changes in the school office",
  description:
    "What a school actually stops doing by hand: fee follow-ups, absence calls, leave notes, UDISE+ data entry. Module by module, and role by role.",
  alternates: { canonical: "https://www.unitywebworks.com/product-school-erp.html" },
};

// Deliberately not the home page's module grid. The home page answers "what is in
// it"; this page answers "what stops being done by hand", which is the question a
// head of school actually weighs.
const changes = [
  {
    icon: Wallet,
    area: "Fees",
    before: "Staff ring parents one at a time, work off a dues list in Excel, and write receipts by hand.",
    after: "Reminders go out on WhatsApp in one click, parents can pay online by UPI or card, and the dues list builds itself.",
  },
  {
    icon: GraduationCap,
    area: "Exams and report cards",
    before: "Marks go into a register, totals and ranks are worked out by hand, and each report card is written out one at a time.",
    after: "Teachers enter marks once. Percentage, grade and class rank work themselves out, and parents see the card when the school publishes it.",
  },
  {
    icon: CalendarCheck,
    area: "Attendance",
    before: "A paper register goes round, and nobody tells a parent their child is missing until the day has ended.",
    after: "A teacher marks the class in seconds, and the parent of an absent child hears within minutes.",
  },
  {
    icon: CalendarX,
    area: "Leave",
    before: "A parent phones the office, somebody writes it on a pad, and the register is corrected later, or not.",
    after: "The parent fills a form inside WhatsApp, a teacher approves it, and the register updates itself.",
  },
  {
    icon: MessageCircle,
    area: "Parent messages",
    before: "Unofficial WhatsApp groups, where anyone can post and nothing is on record.",
    after: "Official messages from the school's own number, with consent recorded and every send logged.",
  },
  {
    icon: Users,
    area: "Admissions",
    before: "A walk-in, a phone call and a message land in three places, and most are never followed up.",
    after: "Every enquiry lands in one pipeline with a status, so nobody is lost between first contact and admission.",
  },
  {
    icon: ShieldCheck,
    area: "UDISE+ and reports",
    before: "Days of re-typing data that already exists in the registers, before every submission.",
    after: "The data is already structured, so the export is a click rather than a fortnight.",
  },
  {
    icon: CalendarDays,
    area: "Timetable and homework",
    before: "Printed sheets on a noticeboard, and homework a child may or may not have written down.",
    after: "Built once in the system, and homework reaches the parent the moment it is set.",
  },
  {
    icon: FileCheck2,
    area: "Certificates",
    before: "Typed out fresh each time, from a file somebody has to find first.",
    after: "Bonafide, transfer and conduct certificates generated from the student record, ready to print.",
  },
];

const roles = [
  {
    icon: Briefcase,
    who: "The head of school",
    gets: "One dashboard: collections against expectation, attendance across classes, admissions in the pipeline, and what went out to parents.",
    sees: ["Fee collection and outstanding dues", "Attendance across every class", "The admission funnel", "A log of every message sent"],
  },
  {
    icon: Wallet,
    who: "The accountant",
    gets: "Fee structures per class, payments recorded against the student, and reminders that go out without anyone making a call.",
    sees: ["Class-wise fee structures", "Online payments by UPI and card", "Defaulter list, always current", "WhatsApp reminders in one click"],
  },
  {
    icon: CalendarCheck,
    who: "The class teacher",
    gets: "Attendance, homework, leave approvals and their own timetable — without asking the office for anything.",
    sees: ["Mark attendance in seconds", "Set homework for the section", "Enter exam marks", "Approve or reject leave", "Their class list and timetable"],
  },
  {
    icon: Smartphone,
    who: "The parent",
    gets: "Everything on the WhatsApp they already have, plus a browser portal that needs no app and no password.",
    sees: ["Fee balance and attendance", "Homework and report cards", "Pay fees online", "Apply for leave inside WhatsApp", "Ask the AI assistant anything, any hour"],
  },
];

export default function SolutionsPage() {
  return (
    <div className="erp-home min-h-screen bg-white font-[Poppins,sans-serif]">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b2545] text-sm font-bold text-white">
              U
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0b2545]">UnityWebWorks</div>
              <div className="-mt-1 text-xs text-slate-500">School ERP</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 sm:flex">
            <Link href="/#features" className="hover:text-[#0b2545]">Features</Link>
            <Link href="/#leave" className="hover:text-[#0b2545]">Leave</Link>
            <Link href="/#pricing" className="hover:text-[#0b2545]">Pricing</Link>
            <Link href="/#faq" className="hover:text-[#0b2545]">FAQ</Link>
          </nav>
          <Link
            href="/#contact"
            className="rounded-md bg-[#0b2545] px-4 py-2 text-sm font-medium text-white hover:bg-[#123a6b]"
          >
            Book a Demo
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="erp-glow relative overflow-hidden bg-gradient-to-b from-[#0b2545] to-[#123a6b] px-6 py-20 text-white">
        <div className="erp-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold tracking-wide text-orange-300">
            SOLUTIONS
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">
            What actually changes in the school office
          </h1>
          <p className="mt-5 text-lg text-slate-200">
            Not a list of modules &mdash; that is{" "}
            <Link href="/#features" className="text-orange-300 underline underline-offset-4">
              on the home page
            </Link>
            . This is the work your staff stop doing by hand, area by area, and what each person
            in the school gets on the first day.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/#contact"
              className="rounded-md bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Book a Free Demo
            </Link>
            <Link
              href="/#pricing"
              className="rounded-md border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              See what it costs
            </Link>
          </div>
        </div>
      </section>

      {/* Before and after */}
      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-[#0b2545]">Nine things that stop being manual</h2>
            <p className="mt-4 text-slate-600">
              Every one of these is how a school runs today. The right-hand column is what the
              system does instead, from the day your data is imported.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {changes.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.area}
                  className="erp-lift rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Icon size={18} />
                    </span>
                    <h3 className="font-semibold text-[#0b2545]">{c.area}</h3>
                  </div>
                  <div className="mt-5 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <X size={15} className="mt-0.5 shrink-0 text-rose-500" />
                      <p className="text-sm leading-relaxed text-slate-500">{c.before}</p>
                    </div>
                    <div className="flex items-start gap-2.5 border-t border-slate-100 pt-3">
                      <Check size={15} className="mt-0.5 shrink-0 text-green-600" />
                      <p className="text-sm leading-relaxed text-slate-700">{c.after}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* By role */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-[#0b2545]">Who sees what</h2>
            <p className="mt-4 text-slate-600">
              Each person signs in to their own view. A teacher never sees the fee ledger, and an
              accountant never marks attendance &mdash; which is the point of roles rather than one
              shared login.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.who}
                  className="erp-lift flex flex-col rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b2545] text-white">
                    <Icon size={18} />
                  </span>
                  <h3 className="mt-4 font-semibold text-[#0b2545]">{r.who}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.gets}</p>
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {r.sees.map((s) => (
                      <li key={s} className="flex items-start gap-2 text-xs text-slate-500">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-orange-500" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leave, pointed at the home section rather than repeated */}
      <section className="relative overflow-hidden bg-[#0b2545] px-6 py-16 text-white">
        <div className="erp-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-5xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <span className="text-xs font-semibold tracking-widest text-orange-300 uppercase">
              The one nobody else does
            </span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Parents apply for leave inside WhatsApp
            </h2>
            <p className="mt-3 text-slate-300">
              No app, no call to the office. The form opens in the chat with their own children
              already listed, a teacher approves it in one tap, and the register updates itself.
            </p>
          </div>
          <Link
            href="/#leave"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
          >
            See how it works <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-2xl font-bold text-[#0b2545]">See it with your own school&rsquo;s data</h2>
          <p className="mt-3 text-slate-600">
            Tell us your school and roughly how many students, and we will set up a demo with your
            classes and fee structure in it, rather than a generic sample.
          </p>
          <Link
            href="/#contact"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#0b2545] px-6 py-3 text-sm font-semibold text-white hover:bg-[#123a6b]"
          >
            <Send size={16} /> Book a Demo
          </Link>
          <p className="mt-4 text-xs text-slate-400">
            Or look through the{" "}
            <Link href="/#pricing" className="underline underline-offset-2 hover:text-slate-600">
              pricing
            </Link>{" "}
            first &mdash; it is on the page, not behind a form.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-slate-100 pt-6 text-sm">
            <a
              href="mailto:naveen@unitywebworks.com"
              className="flex items-center gap-2 text-slate-600 hover:text-[#0b2545]"
            >
              <Mail size={15} /> naveen@unitywebworks.com
            </a>
            <a
              href="tel:+917729069137"
              className="flex items-center gap-2 text-slate-600 hover:text-[#0b2545]"
            >
              <PhoneCall size={15} /> +91 77290 69137
            </a>
            <a
              href="https://wa.me/917729069137"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-medium text-green-700 hover:text-green-800"
            >
              <MessageCircle size={15} /> WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#0b2545] px-6 py-10 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm sm:flex-row">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#0b2545]">
              U
            </div>
            <span className="font-semibold text-white">UnityWebWorks School ERP</span>
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/#pricing" className="hover:text-white">Pricing</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/#contact" className="hover:text-white">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
