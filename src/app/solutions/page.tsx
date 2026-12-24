import Link from "next/link";

// See the note in src/app/page.tsx: the marketing pages here point at the product page
// on unitywebworks.com until the School ERP has its own domain.
export const metadata = {
  alternates: { canonical: "https://www.unitywebworks.com/product-school-erp.html" },
};
import {
  CheckCircle2,
  Users,
  CalendarCheck,
  MessageCircle,
  CalendarDays,
  Wallet,
  Bell,
  ShieldCheck,
  Settings,
  Building2,
  Rocket,
  Mail,
  PhoneCall,
  Send,
} from "lucide-react";

const categories = [
  {
    icon: Users,
    title: "Student Management",
    desc: "Centralise all student data in one secure platform. Auto-generate admission numbers, allocate roll numbers, maintain complete student profiles with academic history, and import existing records from Excel in bulk. Manage year-end promotions and class transfers without manual re-entry.",
    bullets: [
      "Digital student profiles with full history",
      "Bulk import via Excel",
      "Admission number and roll number automation",
      "Year-end promotion workflow",
    ],
  },
  {
    icon: CalendarCheck,
    title: "Attendance Tracking",
    desc: "Mark class-wise daily attendance in seconds. Parents receive instant WhatsApp alerts when their child is marked absent. Generate monthly and term-wise attendance summaries without re-entering data from paper registers.",
    bullets: [
      "Class-wise daily attendance marking",
      "Automatic absence alerts to parents via WhatsApp",
      "Monthly and term attendance summaries",
      "Holiday calendar management",
    ],
  },
  {
    icon: MessageCircle,
    title: "Smart Communication",
    desc: "Replace chaotic WhatsApp groups with structured, official school-to-parent messaging via the WhatsApp Business API. Send attendance alerts, fee reminders and school announcements with delivery tracking and parental opt-in consent management.",
    bullets: [
      "Official WhatsApp Business API integration",
      "Bulk and individual message delivery",
      "Parental opt-in consent and audit trail",
      "24×7 AI assistant for parent queries",
    ],
  },
  {
    icon: CalendarDays,
    title: "Academic Management",
    desc: "Manage timetables, subject allocation, homework assignments and academic year settings in one place. Teachers and administrators get a unified view of academic activities across all classes and sections.",
    bullets: [
      "Class and section timetable builder",
      "Subject and teacher allocation",
      "Academic year management",
      "Homework assignment & tracking",
    ],
  },
  {
    icon: Wallet,
    title: "Fee Management",
    desc: "Configure flexible fee structures per class, record payments with digital receipts, and track outstanding dues. Send automatic WhatsApp fee reminders to parents — eliminating manual phone calls at the start of every month.",
    bullets: [
      "Flexible fee structures per class",
      "Payment recording and digital receipts",
      "Outstanding dues tracking",
      "Automatic WhatsApp fee reminders",
    ],
  },
  {
    icon: Bell,
    title: "Instant Notifications",
    desc: "Deliver time-sensitive information to parents immediately — attendance alerts, fee due notices, homework updates and school announcements. Parents receive updates on WhatsApp without installing any additional app.",
    bullets: [
      "Real-time attendance and fee alerts",
      "Homework and announcement updates",
      "School event notifications",
      "No additional app required",
    ],
  },
];

const valueProps = [
  { icon: ShieldCheck, title: "Transparent Communication", desc: "Official WhatsApp messaging with consent tracking and delivery confirmation." },
  { icon: Settings, title: "Smarter Management", desc: "Automate fee reminders, attendance alerts, and report generation." },
  { icon: Building2, title: "Stronger Schools", desc: "Centralised data, role-based access, and secure cloud hosting." },
  { icon: Rocket, title: "Better Future", desc: "Digital-first administration that scales with your school." },
];

export default function SolutionsPage() {
  return (
    <div className="min-h-screen bg-white font-[Poppins,sans-serif]">
      <header className="border-b border-slate-200 bg-white">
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
          <Link href="/#contact" className="rounded-md bg-[#0b2545] px-4 py-2 text-sm font-medium text-white hover:bg-[#123a6b]">
            Book a Demo
          </Link>
        </div>
      </header>

      {/* Banner */}
      <div className="bg-gradient-to-r from-[#0b2545] to-green-600 px-6 py-10 text-white">
        <div className="mx-auto flex max-w-5xl items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">School ERP Solutions — All in One Platform</h1>
            <p className="mt-2 text-sm text-slate-200">
              School ERP, parent communication and automation — built for how schools actually
              work.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Intro */}
        <div className="rounded-xl bg-blue-50 p-4 text-sm text-slate-600">
          <span className="font-semibold text-[#0b2545]">UnityWebWorks School ERP</span> is a
          cloud-based school ERP platform that unifies student records, fee management,
          attendance, academics, and WhatsApp parent communication. Every module is designed
          around real school workflows — not adapted from generic business software.{" "}
          <Link href="/#problems" className="font-medium text-[#0b2545] underline">
            See the problems we solve.
          </Link>
        </div>

        {/* Categories */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white">
                  <Icon size={18} />
                </div>
                <h3 className="mt-3 font-semibold text-[#0b2545]">{c.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{c.desc}</p>
                <ul className="mt-3 space-y-1.5">
                  {c.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-slate-500">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Why schools choose us */}
        <div className="mt-10 rounded-xl bg-slate-50 p-8 text-center">
          <h2 className="text-xl font-bold text-[#0b2545]">Why Schools Choose UnityWebWorks</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title}>
                  <Icon size={22} className="mx-auto text-green-600" />
                  <h3 className="mt-2 text-sm font-semibold text-[#0b2545]">{v.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-[#0b2545]">Get Started with UnityWebWorks</h2>
          <p className="mt-2 text-sm text-slate-500">Book a personalised demo for your school.</p>
          <Link
            href="/#contact"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#0b2545] px-6 py-3 text-sm font-semibold text-white hover:bg-[#123a6b]"
          >
            <Send size={16} /> Book a Demo
          </Link>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <Mail size={14} /> hello@unitywebworks.example
            </span>
            <span className="flex items-center gap-1.5">
              <PhoneCall size={14} /> +91 00000 00000
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
