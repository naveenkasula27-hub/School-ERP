import Link from "next/link";
import DemoRequestForm from "@/components/DemoRequestForm";

// Until the School ERP has a domain of its own, this page and the product page on
// unitywebworks.com sell the same thing to the same searches. Pointing the canonical
// there keeps the two from competing, and stops a vercel.app URL becoming the address
// Google knows the product by. Remove this when the real domain goes up.
export const metadata = {
  alternates: { canonical: "https://www.unitywebworks.com/product-school-erp.html" },
};
import {
  Users,
  Wallet,
  CalendarCheck,
  CalendarDays,
  BookOpen,
  Bus,
  Library,
  ShieldCheck,
  Bot,
  UserPlus,
  MessageCircle,
  CheckCircle2,
  FileCheck2,
  Briefcase,
  Smartphone,
  Cloud,
  Lock,
  Sparkles,
  X,
  Check,
  Clock,
  PhoneCall,
  AlertTriangle,
  FileWarning,
  ShieldAlert,
  ClipboardX,
  Mail,
  Gift,
  Settings,
  Building2,
  Rocket,
  ArrowRight,
  ListChecks,
  Send,
  KeyRound,
  Server,
  RefreshCw,
  Ban,
  Headphones,
  CalendarX,
  IndianRupee,
  Zap,
  GraduationCap,
} from "lucide-react";

function InstagramIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9v-2.89h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
    </svg>
  );
}

function LinkedinIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

const trustStrip = [
  { icon: Cloud, label: "Cloud-Based" },
  { icon: Smartphone, label: "Mobile-Friendly" },
  { icon: MessageCircle, label: "WhatsApp-Native" },
  { icon: Lock, label: "Role-Based Security" },
  { icon: Sparkles, label: "AI Built-In" },
];

const problems = [
  {
    icon: Clock,
    bg: "bg-red-50",
    fg: "text-red-600",
    title: "Fee follow-ups eat the week",
    desc: "Staff spend days calling parents one by one about pending fees, instead of the system chasing it automatically.",
  },
  {
    icon: ClipboardX,
    bg: "bg-amber-50",
    fg: "text-amber-600",
    title: "Admission enquiries fall through",
    desc: "A walk-in, a WhatsApp message and a phone enquiry all land in different places — most never get followed up.",
  },
  {
    icon: PhoneCall,
    bg: "bg-orange-50",
    fg: "text-orange-600",
    title: "The office phone never stops",
    desc: "\"What's the fee?\", \"is school open tomorrow?\", \"did my child reach?\" — the same questions, every single day.",
  },
  {
    icon: AlertTriangle,
    bg: "bg-rose-50",
    fg: "text-rose-600",
    title: "Parents find out about absences too late",
    desc: "By the time anyone notices a child was marked absent, the school day is already over.",
  },
  {
    icon: FileWarning,
    bg: "bg-indigo-50",
    fg: "text-indigo-600",
    title: "Compliance reports take days to compile",
    desc: "UDISE+ and other government submissions mean manually re-typing data that already exists in your registers.",
  },
  {
    icon: ShieldAlert,
    bg: "bg-slate-100",
    fg: "text-slate-600",
    title: "One shared login, no accountability",
    desc: "Everyone uses the same Excel file or login, so there's no way to tell who changed what, or limit who can see what.",
  },
];

const features = [
  { icon: Users, title: "Admissions & Students", bg: "bg-blue-50", fg: "text-blue-600", bullets: ["Quick admission entry", "Auto admission numbers", "DOB & gender captured for UDISE+", "Class & section allocation"] },
  { icon: UserPlus, title: "Admission CRM", bg: "bg-violet-50", fg: "text-violet-600", bullets: ["Enquiry capture from every source", "Enquiry status pipeline", "Follow-up tracking", "Walk-in & referral logging"] },
  { icon: Wallet, title: "Fee Management", bg: "bg-amber-50", fg: "text-amber-600", bullets: ["Class-wise fee structures", "Parents pay online by UPI or card", "Dues & defaulter tracking", "Automatic WhatsApp reminders"] },
  { icon: GraduationCap, title: "Exams & Report Cards", bg: "bg-yellow-50", fg: "text-yellow-700", bullets: ["Subject-wise marks entry", "Your own grade bands", "Percentage, grade & class rank worked out", "Report cards in the parent portal"] },
  { icon: CalendarCheck, title: "Attendance", bg: "bg-cyan-50", fg: "text-cyan-600", bullets: ["Daily class attendance", "Instant absence alerts", "Per-student attendance history", "Present / absent reports"] },
  { icon: CalendarX, title: "Leave Applications", bg: "bg-orange-50", fg: "text-orange-600", bullets: ["Parents apply inside WhatsApp", "No app and no call to the office", "Staff approve or reject in one tap", "Approved leave fills the register"] },
  { icon: CalendarDays, title: "Timetable & Academics", bg: "bg-rose-50", fg: "text-rose-600", bullets: ["Class & section timetable builder", "Subject & teacher allocation", "Monday–Saturday weekly grid", "One subject per period, per section"] },
  { icon: BookOpen, title: "Homework & Assignments", bg: "bg-indigo-50", fg: "text-indigo-600", bullets: ["Homework assigned per section", "Instant WhatsApp notification", "Due-date tracking", "Subject-wise homework log"] },
  { icon: Bus, title: "Transport", bg: "bg-orange-50", fg: "text-orange-600", bullets: ["Route management", "Transport fee per route", "Student-route assignment", "Transport fee in student ledger"] },
  { icon: Library, title: "Library", bg: "bg-emerald-50", fg: "text-emerald-600", bullets: ["Book catalog", "14-day issue/return tracking", "Overdue visibility", "Available-copies tracking"] },
  { icon: FileCheck2, title: "Certificates & Documents", bg: "bg-sky-50", fg: "text-sky-600", bullets: ["Bonafide certificates", "Transfer certificates", "Conduct certificates", "Ready-to-print output"] },
  { icon: Briefcase, title: "Staff Management", bg: "bg-fuchsia-50", fg: "text-fuchsia-600", bullets: ["Staff profiles & roles", "Role-based access control", "Class teacher assignment", "Admin-only staff accounts"] },
  { icon: ShieldCheck, title: "UDISE+ Compliance", bg: "bg-teal-50", fg: "text-teal-600", bullets: ["One-click UDISE+ export", "Government-format student data", "Class & section-wise rollup", "Audit-ready record keeping"] },
  { icon: Smartphone, title: "Parent Portal", bg: "bg-lime-50", fg: "text-lime-700", bullets: ["Passwordless OTP login", "Pay fees online", "Fees, attendance & homework", "Report cards once published"] },
  { icon: MessageCircle, title: "WhatsApp Automation", bg: "bg-green-50", fg: "text-green-600", bullets: ["Automatic fee reminders", "Absence alerts", "Homework & leave updates", "Full delivery audit log"] },
  { icon: Bot, title: "24×7 AI Assistant", bg: "bg-purple-50", fg: "text-purple-600", bullets: ["Instant replies to parent queries", "Fee balance, attendance & homework info", "No external app installation", "Works on parents' existing WhatsApp"] },
];

const comparison = [
  { label: "Fee tracking & reminders", us: "Automatic, on WhatsApp", them: "Manual phone calls" },
  { label: "Absence alerts to parents", us: "Instant, automatic", them: "Usually none" },
  { label: "Admission enquiry tracking", us: "Enquiry-to-admission funnel", them: "Paper registers" },
  { label: "UDISE+ government export", us: "One click", them: "Manual data entry" },
  { label: "Parent questions at 11pm", us: "AI Assistant replies on WhatsApp", them: "Wait for office hours" },
  { label: "Staff access control", us: "Role-based logins", them: "One shared Excel file" },
];

const valueProps = [
  { icon: ShieldCheck, title: "Transparent Communication", desc: "Official WhatsApp Business messaging with parental consent, delivery tracking and a complete audit trail." },
  { icon: Settings, title: "Smarter Management", desc: "Automate fee reminders, attendance alerts, report generation and admission workflows from one dashboard." },
  { icon: Building2, title: "Stronger Schools", desc: "Centralised student data, role-based access control, and secure cloud hosting with encryption and backups." },
  { icon: Rocket, title: "Better Future", desc: "Digital-first school administration that scales with your institution and keeps parents connected." },
];

const setupSteps = [
  { n: 1, title: "Book a Demo", desc: "See how UnityWebWorks School ERP works and talk to our team about getting started." },
  { n: 2, title: "Setup Your School", desc: "Add classes, sections, fee structure and academic year." },
  { n: 3, title: "Import Students", desc: "Send us your existing student list in Excel — our team imports it for you." },
  { n: 4, title: "Go Live", desc: "Your team starts managing admissions, fees, and attendance — from day one." },
];

const securityItems = [
  { icon: KeyRound, title: "Data Encryption", desc: "Data is encrypted in transit (HTTPS) and at rest using industry-standard encryption." },
  { icon: Lock, title: "Role-Based Access", desc: "Each staff member sees only what they need to — admin, accountant or teacher." },
  { icon: Server, title: "Cloud Hosted", desc: "Hosted on secure cloud infrastructure built for high uptime." },
  { icon: RefreshCw, title: "Daily Backups", desc: "Automated daily backups, so your data is never lost." },
  { icon: Ban, title: "No Data Selling", desc: "We never sell or share your school data with third parties." },
  { icon: Headphones, title: "Dedicated Support", desc: "WhatsApp & email support for every account." },
];

const faqs = [
  {
    q: "Is WhatsApp sending actually live in this demo?",
    a: "Yes. Each school connects its own WhatsApp Business number through a one-click Meta sign-in, and OTPs, fee reminders and alerts go out for real from that number — not simulated.",
  },
  {
    q: "Do parents need to install an app?",
    a: "No. Parents log in to a browser-based portal with just their WhatsApp number and a one-time code — no app, no password to remember.",
  },
  {
    q: "Is our school's data isolated from other schools?",
    a: "Yes. Every record is scoped to your school, and staff only see what their role permits — admin, accountant or teacher.",
  },
  {
    q: "Can this fit our board — CBSE, ICSE or state board?",
    a: "The system is built around classes, sections and students rather than one board's rules, so it adapts to CBSE, ICSE, IB or state-board schools.",
  },
  {
    q: "What does it cost?",
    a: "\u20b920,000 once to set your school up and import your data, then a flat monthly fee by size: \u20b92,999 up to 300 students, \u20b95,999 up to 800, \u20b98,999 up to 1,500, and a quote above that or for several branches. Pay yearly and two months are free. Meta bills the school separately for WhatsApp messages, at its own rates. All prices exclude 18% GST.",
  },
];

export default function MarketingHome() {
  return (
    <div className="erp-home min-h-screen bg-white font-[Poppins,sans-serif]">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b2545] text-sm font-bold text-white">
              U
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0b2545]">UnityWebWorks</div>
              <div className="-mt-1 text-xs text-slate-500">School ERP</div>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 sm:flex">
            <a href="#features" className="hover:text-[#0b2545]">Features</a>
            <Link href="/solutions" className="hover:text-[#0b2545]">Solutions</Link>
            <a href="#why" className="hover:text-[#0b2545]">Why Us</a>
            <a href="#compare" className="hover:text-[#0b2545]">Compare</a>
            <a href="#pricing" className="hover:text-[#0b2545]">Pricing</a>
            <a href="#faq" className="hover:text-[#0b2545]">FAQ</a>
            <a href="#contact" className="hover:text-[#0b2545]">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/portal/login"
              className="hidden text-sm font-medium text-slate-600 hover:text-[#0b2545] sm:inline-block"
            >
              Parent Portal
            </Link>
            <Link
              href="/login"
              className="rounded-md bg-[#0b2545] px-4 py-2 text-sm font-medium text-white hover:bg-[#123a6b]"
            >
              Staff Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="erp-glow relative overflow-hidden bg-gradient-to-b from-[#0b2545] to-[#123a6b] px-6 py-20 text-white">
        <div className="erp-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold tracking-wide text-orange-300">
              BUILD · GROW · AUTOMATE
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">
              Cloud-Based School ERP, Parent Communication &amp; Automation — All in One Platform
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-slate-200 lg:mx-0">
              UnityWebWorks School ERP runs in the cloud, so your team works from any phone or
              laptop with nothing to install. Manage admissions, fees, attendance and academics,
              with WhatsApp built into every workflow, not bolted on as an afterthought.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {["Your own WhatsApp number", "Leave applications in WhatsApp", "24\u00d77 AI assistant", "UDISE+ export"].map((c) => (
                <span
                  key={c}
                  className="erp-float rounded-full border border-white/25 px-3 py-1 text-xs font-semibold text-white/90"
                >
                  {c}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <a
                href="#contact"
                className="rounded-md bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Book a Free Demo
              </a>
              <Link
                href="/portal/login"
                className="rounded-md border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Try Parent Portal
              </Link>
              <Link
                href="/login"
                className="rounded-md border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Staff Login
              </Link>
            </div>

            <div className="mx-auto mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8 lg:mx-0">
              <div>
                <div className="text-2xl font-bold text-orange-300">15</div>
                <div className="mt-1 text-xs text-slate-300">Modules Built</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-300">100%</div>
                <div className="mt-1 text-xs text-slate-300">WhatsApp-Native</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-300">Live</div>
                <div className="mt-1 text-xs text-slate-300">Demo Available Now</div>
              </div>
            </div>
          </div>

          {/* Dashboard mockup */}
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            <div className="absolute -inset-4 rounded-3xl bg-orange-500/10 blur-2xl" />
            <div className="relative rounded-2xl border border-white/10 bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs font-medium text-slate-400">Sunrise Public School</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-blue-50 p-3">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Users size={16} />
                    <span className="text-xs font-medium">Active Students</span>
                  </div>
                  <div className="mt-2 text-xl font-bold text-[#0b2545]">1,284</div>
                </div>
                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="flex items-center gap-2 text-amber-600">
                    <Wallet size={16} />
                    <span className="text-xs font-medium">Fees Collected</span>
                  </div>
                  <div className="mt-2 text-xl font-bold text-[#0b2545]">₹18.4L</div>
                </div>
                <div className="rounded-xl bg-cyan-50 p-3">
                  <div className="flex items-center gap-2 text-cyan-600">
                    <CalendarCheck size={16} />
                    <span className="text-xs font-medium">Present Today</span>
                  </div>
                  <div className="mt-2 text-xl font-bold text-[#0b2545]">96%</div>
                </div>
                <div className="rounded-xl bg-green-50 p-3">
                  <div className="flex items-center gap-2 text-green-600">
                    <MessageCircle size={16} />
                    <span className="text-xs font-medium">WhatsApp Sent</span>
                  </div>
                  <div className="mt-2 text-xl font-bold text-[#0b2545]">342</div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-100 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Fee Collection Trend</span>
                  <span className="text-xs text-green-600">▲ 12%</span>
                </div>
                <div className="flex h-12 items-end gap-1.5">
                  {[40, 55, 35, 70, 60, 85, 65, 95].map((h, i) => (
                    <div
                      key={i}
                      className="erp-bar flex-1 rounded-t bg-gradient-to-t from-[#0b2545] to-orange-400"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <Bot size={16} />
                </div>
                <p className="text-xs text-slate-600">
                  <span className="font-medium text-[#0b2545]">AI Assistant:</span> &quot;Fee due for
                  Ananya is ₹3,000.&quot;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-slate-100 bg-slate-50 px-6 py-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {trustStrip.map((t) => {
            const Icon = t.icon;
            return (
              <div key={t.label} className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Icon size={16} className="text-[#0b2545]" />
                {t.label}
              </div>
            );
          })}
        </div>
      </section>

      {/* Problems we solve */}
      <section id="problems" className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-bold text-[#0b2545]">
            Sound Familiar?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
            Every one of these is a daily reality we built UnityWebWorks School ERP to remove.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-lg ${p.bg} ${p.fg}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="font-semibold text-[#0b2545]">{p.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section id="why" className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold text-[#0b2545]">
            Reduce Your Workload. Not Add to It.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
            School admins are overloaded. We automate the repetitive work so your team can focus
            on what matters.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { title: "No More Excel Sheets", desc: "Student records, fee ledgers, attendance — all digital and searchable." },
              { title: "Auto Fee Reminders via WhatsApp", desc: "Send reminders to every parent automatically, with zero manual follow-up." },
              { title: "24×7 AI Assistant", desc: "Parents get instant answers without calling the office." },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border-l-4 border-orange-500 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 font-semibold text-[#0b2545]">
                  <CheckCircle2 size={18} className="text-orange-500" />
                  {item.title}
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full features grid */}
      <section id="features" className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-bold text-[#0b2545]">
            Everything Your School Needs, In One Platform
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
            Every module below is built and working in the live demo — not a roadmap promise.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 transition-shadow hover:border-orange-300 hover:shadow-md">
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-lg ${f.bg} ${f.fg}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className={`font-semibold ${f.fg}`}>{f.title}</h3>
                  <ul className="mt-3 space-y-2">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-slate-600">
                        <Check size={15} className={`mt-0.5 shrink-0 ${f.fg}`} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leave applications: the one thing no competitor in this market does */}
      <section id="leave" className="relative overflow-hidden bg-[#0b2545] px-6 py-20 text-white">
        <div className="erp-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-widest text-orange-300 uppercase">
              New
            </span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Parents apply for leave without leaving WhatsApp
            </h2>
            <p className="mt-4 text-slate-300">
              A parent messages to say their child will be away. Instead of a phone call to the
              office and a note in a register, they get a short form that opens inside WhatsApp,
              with their own children already listed. No app to install, nothing to sign in to.
            </p>
          </div>

          <ol className="mt-12 grid gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { n: 1, t: "A parent messages", d: "\u201cMy son will not come tomorrow.\u201d" },
              { n: 2, t: "The form arrives", d: "With their children already in the list." },
              { n: 3, t: "They fill it in", d: "Reason, dates and a note, inside WhatsApp." },
              { n: 4, t: "A teacher decides", d: "Approve or reject, in one tap." },
              { n: 5, t: "The register updates", d: "And no absence alert is sent for that day." },
            ].map((step, i, all) => (
              <li key={step.n} className="erp-step relative text-center sm:text-left">
                {i < all.length - 1 && (
                  <span
                    className="erp-track absolute top-6 left-[calc(50%+34px)] hidden h-0.5 w-[calc(100%-56px)] lg:block"
                    aria-hidden="true"
                  />
                )}
                <span className="erp-ping mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-base font-bold text-[#0b2545] sm:mx-0">
                  {step.n}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">{step.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{step.d}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Zap,
                t: "Nothing to install",
                d: "It runs on the WhatsApp a parent already has. That is the whole reason they use it.",
              },
              {
                icon: ShieldCheck,
                t: "Only their own children",
                d: "A parent can only apply for a child registered to their number. The form checks it, not the phone.",
              },
              {
                icon: CalendarCheck,
                t: "The register stays honest",
                d: "Approved leave is written onto attendance, and the absence alert is suppressed for those days.",
              },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.t}
                  className="erp-lift rounded-2xl border border-white/15 bg-white/5 p-6"
                >
                  <Icon size={20} className="text-orange-300" />
                  <h3 className="mt-3 text-sm font-semibold text-white">{c.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{c.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WhatsApp-first phone mockup */}
      <section className="bg-gradient-to-br from-green-700 via-green-600 to-[#0b2545] px-6 py-20 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold tracking-wide">
              <MessageCircle size={14} /> WHATSAPP FIRST
            </span>
            <h2 className="mt-6 text-2xl font-bold leading-tight sm:text-3xl">
              Built for the Way Schools Already Communicate — On WhatsApp
            </h2>
            <p className="mt-4 max-w-lg text-sm text-green-50/90">
              Unlike traditional school software, we have WhatsApp communication built directly
              into every workflow — not bolted on as an afterthought.
            </p>

            <div className="mt-8 space-y-4">
              {[
                { icon: Wallet, title: "Automatic fee reminders", desc: "Send individual or bulk WhatsApp reminders for pending fees. Parents get a message; you get fewer calls." },
                { icon: CalendarCheck, title: "Absence notifications", desc: "Parents get an instant WhatsApp message when their child is marked absent." },
                { icon: Bot, title: "24×7 AI Assistant for Parents", desc: "Parents ask any query on WhatsApp (fees, homework, schedule) and get an instant reply. No app to install." },
                { icon: Send, title: "Instant notifications & alerts", desc: "Attendance, fee dues, homework and leave decisions delivered straight to parents' WhatsApp." },
                { icon: ShieldCheck, title: "Official WhatsApp Business API", desc: "Messages delivered reliably, logged for audit — not blocked as spam." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                      <Icon size={18} />
                    </div>
                    <p className="text-sm text-green-50/90">
                      <span className="font-semibold text-white">{item.title}</span> — {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Phone mockup */}
          <div className="mx-auto w-full max-w-[280px]">
            <div className="rounded-[2rem] border-4 border-slate-900 bg-slate-900 p-2 shadow-2xl">
              <div className="overflow-hidden rounded-[1.5rem] bg-[#e5ddd5]">
                <div className="flex items-center gap-2 bg-green-700 px-3 py-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm">
                    🏫
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">School Name</div>
                    <div className="text-[10px] text-green-100">Official WhatsApp Business</div>
                  </div>
                </div>
                <div className="space-y-2 p-3">
                  <div className="erp-msg ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-white p-2 text-[10px] text-slate-700 shadow-sm">
                    <span className="font-semibold text-blue-700">💰 Fee Reminder</span>
                    <p className="mt-1">
                      Dear Parent, the school fee for Ananya is pending. Please pay at the school
                      office or online at your earliest convenience.
                    </p>
                    <div className="mt-1 text-right text-[9px] text-slate-400">10:32 AM</div>
                  </div>
                  <div className="erp-msg ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-white p-2 text-[10px] text-slate-700 shadow-sm">
                    <span className="font-semibold text-blue-700">📋 Attendance Alert</span>
                    <p className="mt-1">
                      Your ward was marked absent today. Please contact the class teacher if this
                      is incorrect.
                    </p>
                    <div className="mt-1 text-right text-[9px] text-slate-400">11:15 AM</div>
                  </div>
                  <div className="erp-msg mr-auto max-w-[75%] rounded-lg rounded-tl-none bg-green-100 p-2 text-[10px] text-slate-700 shadow-sm">
                    What is the current fee balance?
                    <div className="mt-1 text-right text-[9px] text-slate-400">11:20 AM</div>
                  </div>
                  <div className="erp-typing mr-auto flex w-14 gap-1 rounded-lg rounded-tl-none bg-white p-2.5 shadow-sm" aria-hidden="true">
                    <span className="erp-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
                    <span className="erp-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
                    <span className="erp-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
                  </div>
                  <div className="erp-msg ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-white p-2 text-[10px] text-slate-700 shadow-sm">
                    <span className="font-semibold text-purple-700">🤖 AI Assistant</span>
                    <p className="mt-1">
                      Ananya has ₹3,000 outstanding for this term.
                    </p>
                    <div className="mt-1 text-right text-[9px] text-slate-400">11:20 AM ✓✓</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 px-3 py-2">
                  <div className="flex-1 rounded-full bg-white px-3 py-1.5 text-[10px] text-slate-400">
                    Type a message...
                  </div>
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-white">
                    <Send size={12} />
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-green-50/70">
              Example conversation — sent from your school’s own number once connected
            </p>
          </div>
        </div>
      </section>

      {/* Why UnityWebWorks */}
      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full bg-blue-50 px-4 py-1 text-xs font-semibold tracking-wide text-[#0b2545]">
            WHY UNITYWEBWORKS
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold text-[#0b2545] sm:text-3xl">
            Transparent Communication. Smarter Management. Stronger Schools.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
            A complete school ERP platform designed to help schools operate more efficiently.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="rounded-xl border border-slate-200 bg-white p-5 text-left">
                  <Icon size={22} className="text-green-600" />
                  <h3 className="mt-3 font-semibold text-[#0b2545]">{v.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{v.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              <ArrowRight size={16} /> Explore All Solutions
            </a>
            <a
              href="#problems"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
            >
              <ListChecks size={16} /> Problems We Solve
            </a>
          </div>
        </div>
      </section>

      {/* Simple setup */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full bg-blue-50 px-4 py-1 text-xs font-semibold tracking-wide text-[#0b2545]">
            SIMPLE SETUP
          </span>
          <h2 className="mx-auto mt-4 max-w-xl text-2xl font-bold text-[#0b2545] sm:text-3xl">
            Your Staff Can Start Using It in a Day
          </h2>
          {/* What we control is the configuration, the import and the training, and that
              is what this promises. WhatsApp goes live when Meta approves the templates,
              which is Meta's clock and not ours, so no deadline is put on it. */}
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
            No complex onboarding. No IT team required. We configure your school, import your
            data and train your team in a day. WhatsApp switches on as soon as Meta approves
            your templates, which usually takes another day or two.
          </p>

          <div className="mt-12 flex flex-col items-stretch gap-8 sm:flex-row sm:items-start">
            {setupSteps.map((s, i) => (
              <div key={s.n} className="flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b2545] font-bold text-white">
                  {s.n}
                </div>
                <div className="sm:mt-1">
                  <h3 className="font-semibold text-[#0b2545]">{s.title}</h3>
                  <p className="mt-1 max-w-[180px] text-xs text-slate-500">{s.desc}</p>
                </div>
                {i < setupSteps.length - 1 && (
                  <ArrowRight size={16} className="mt-3 hidden shrink-0 text-slate-300 sm:block" />
                )}
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-xl bg-blue-50 px-6 py-4 text-xs font-medium text-slate-600">
            {["No training headaches", "We migrate your data", "Dedicated onboarding support", "Free 30-day trial"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check size={14} className="text-green-600" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section id="compare" className="px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-2xl font-bold text-[#0b2545]">
            UnityWebWorks vs. Spreadsheets &amp; Phone Calls
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
            What changes for your office when you move off manual tracking.
          </p>
          <div className="mt-10 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#0b2545] text-white">
                  <th className="px-5 py-3 font-medium">What you get</th>
                  <th className="px-5 py-3 font-medium">UnityWebWorks</th>
                  <th className="px-5 py-3 font-medium">Manual / Excel</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row, i) => (
                  <tr key={row.label} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                    <td className="px-5 py-3 font-medium text-slate-700">{row.label}</td>
                    <td className="px-5 py-3 text-slate-700">
                      <span className="flex items-center gap-2">
                        <Check size={16} className="shrink-0 text-green-600" /> {row.us}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      <span className="flex items-center gap-2">
                        <X size={16} className="shrink-0 text-slate-300" /> {row.them}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold tracking-widest text-orange-600 uppercase">
              Pricing
            </span>
            <h2 className="mt-3 text-3xl font-bold text-[#0b2545]">What a school pays</h2>
            <p className="mt-4 text-slate-600">
              One flat fee for the school, not a per-student meter that climbs every admission
              season. WhatsApp, the AI assistant and all sixteen modules are included &mdash; there
              is no separate messaging add-on.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { size: "Up to 300 students", price: "\u20b92,999", who: "Small schools, pre-schools and coaching centres" },
              { size: "301 \u2013 800 students", price: "\u20b95,999", who: "The usual size of a CBSE or state-board school", pick: true },
              { size: "801 \u2013 1,500 students", price: "\u20b98,999", who: "Larger schools with several sections per class" },
              { size: "Above 1,500", price: "Let\u2019s talk", who: "Priced per branch, with one dashboard across all of them" },
            ].map((tier) => (
              <div
                key={tier.size}
                className={`erp-lift rounded-2xl border bg-white p-6 ${
                  tier.pick ? "border-[#0b2545] shadow-lg" : "border-slate-200"
                }`}
              >
                <p className="text-xs font-semibold tracking-wide text-orange-600 uppercase">
                  {tier.size}
                </p>
                <p className="mt-3 text-3xl font-bold text-[#0b2545]">{tier.price}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {tier.price.startsWith("\u20b9") ? "per month" : "or multi-branch"}
                </p>
                <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-600">
                  {tier.who}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 border-l-4 border-l-orange-500 bg-white p-6">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <div className="flex items-center gap-2 text-[#0b2545]">
                  <IndianRupee size={16} className="text-orange-500" />
                  <span className="text-sm font-semibold">Setup is &#8377;20,000, once</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Configuring your classes, sections, fee heads and exam pattern, importing your
                  existing data from Excel, connecting your WhatsApp number, and training staff.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[#0b2545]">
                  <Gift size={16} className="text-orange-500" />
                  <span className="text-sm font-semibold">Pay yearly, get two months</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  An annual plan costs ten months, not twelve. Monthly can be stopped any time, and
                  your data is exported to you if you leave.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[#0b2545]">
                  <MessageCircle size={16} className="text-orange-500" />
                  <span className="text-sm font-semibold">Messages are not ours to charge for</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Meta bills your school directly at its own published rates, and we add no markup.
                  All prices exclude 18% GST.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Privacy */}
      <section className="bg-[#0b2545] px-6 py-16 text-white">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-semibold tracking-wide text-orange-300">
            SECURITY &amp; PRIVACY
          </span>
          <h2 className="mx-auto mt-4 max-w-xl text-2xl font-bold sm:text-3xl">
            Your School Data is Safe with Us
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            We take data security as seriously as any school administrator should. Your student
            and financial data is always protected.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {securityItems.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="rounded-xl border border-white/10 bg-white/5 p-5 text-left">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-orange-300">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-3 font-semibold text-white">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-300">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live demo CTA */}
      <section className="bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold text-[#0b2545]">See It Working, Right Now</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
            No sign-up needed — explore the actual staff dashboard and parent portal with live
            demo data.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-left">
              <h3 className="font-semibold text-[#0b2545]">Staff Dashboard</h3>
              <p className="mt-1 text-sm text-slate-500">
                Admissions, fees, attendance, staff, certificates and more.
              </p>
              <p className="mt-3 font-mono text-xs text-slate-400">
                admin@sunrise.edu / admin123
              </p>
              <Link
                href="/login"
                className="mt-4 inline-block rounded-md bg-[#0b2545] px-4 py-2 text-sm font-medium text-white hover:bg-[#123a6b]"
              >
                Open Staff Login
              </Link>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-left">
              <h3 className="font-semibold text-[#0b2545]">Parent Portal</h3>
              <p className="mt-1 text-sm text-slate-500">
                Passwordless OTP login — see a child&apos;s fees, attendance and homework.
              </p>
              <p className="mt-3 font-mono text-xs text-slate-400">
                Enter any WhatsApp number, OTP shown on screen in demo mode
              </p>
              <Link
                href="/portal/login"
                className="mt-4 inline-block rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                Open Parent Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-2xl font-bold text-[#0b2545]">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-lg border border-slate-200 p-4">
                <summary className="cursor-pointer list-none font-medium text-slate-800 group-open:text-[#0b2545]">
                  {f.q}
                </summary>
                <p className="mt-2 text-sm text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <span className="mx-auto block w-fit rounded-full bg-blue-50 px-4 py-1 text-xs font-semibold tracking-wide text-[#0b2545]">
            GET IN TOUCH
          </span>
          <h2 className="mt-4 text-center text-2xl font-bold text-[#0b2545] sm:text-3xl">
            Book a Free Demo for Your School
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
            Fill in the form and we&apos;ll contact you within one working day to schedule a personalised
            walkthrough.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
            <DemoRequestForm />

            <div className="space-y-4">
              {[
                { icon: Mail, title: "Email Us", lines: ["naveen@unitywebworks.com"], href: "mailto:naveen@unitywebworks.com" },
                { icon: PhoneCall, title: "Call Us", lines: ["+91 77290 69137"], href: "tel:+917729069137" },
                { icon: MessageCircle, title: "WhatsApp Support", lines: ["Message +91 77290 69137"], href: "https://wa.me/917729069137", accent: true },
                { icon: Clock, title: "Response Time", lines: ["We reply within one working day"] },
                { icon: Gift, title: "Free Trial", lines: ["Start your trial before any billing begins"] },
              ].map((c) => {
                const Icon = c.icon;
                // A card with an href becomes a link, so tapping it on a phone dials,
                // opens mail, or opens the WhatsApp chat.
                const Card = c.href ? "a" : "div";
                const linkProps = c.href
                  ? {
                      href: c.href,
                      ...(c.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {}),
                    }
                  : {};
                return (
                  <Card
                    key={c.title}
                    {...linkProps}
                    className={`flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 ${
                      c.href ? "transition hover:border-[#0b2545] hover:shadow-sm" : ""
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${
                        c.accent ? "bg-green-600" : "bg-[#0b2545]"
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0b2545]">{c.title}</div>
                      {c.lines.map((l) => (
                        <div key={l} className="text-xs text-slate-500">
                          {l}
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}

              <p className="rounded-xl bg-blue-50 p-3 text-xs text-slate-500">
                Your information is kept strictly confidential and used only to contact you
                regarding your demo request.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0b2545] px-6 pt-16 pb-8 text-slate-300">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#0b2545]">
                U
              </div>
              <div>
                <div className="text-sm font-semibold text-white">UnityWebWorks</div>
                <div className="-mt-1 text-xs text-slate-400">School ERP</div>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              School ERP, parent communication and automation — all in one platform.
            </p>
            <span className="mt-4 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-orange-300">
              BUILD · GROW · AUTOMATE
            </span>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://instagram.com/unitywebworks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="UnityWebWorks on Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <InstagramIcon size={15} />
              </a>
              <a
                href="https://facebook.com/unitywebworks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="UnityWebWorks on Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <FacebookIcon size={15} />
              </a>
              <a
                href="https://linkedin.com/company/unitywebworks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="UnityWebWorks on LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <LinkedinIcon size={15} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href="#features" className="text-slate-400 hover:text-white">Features</a></li>
              <li><Link href="/solutions" className="text-slate-400 hover:text-white">Solutions</Link></li>
              <li><a href="#why" className="text-slate-400 hover:text-white">Why Us</a></li>
              <li><a href="#compare" className="text-slate-400 hover:text-white">Compare</a></li>
              <li><a href="#faq" className="text-slate-400 hover:text-white">FAQ</a></li>
              <li><a href="#contact" className="text-slate-400 hover:text-white">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Modules</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/login" className="text-slate-400 hover:text-white">Staff Dashboard</Link></li>
              <li><Link href="/portal/login" className="text-slate-400 hover:text-white">Parent Portal</Link></li>
              <li><span className="text-slate-400">Fee Management</span></li>
              <li><span className="text-slate-400">WhatsApp Automation</span></li>
              <li><span className="text-slate-400">UDISE+ Compliance</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="mailto:naveen@unitywebworks.com"
                  className="flex items-start gap-2 text-slate-400 hover:text-white"
                >
                  <Mail size={15} className="mt-0.5 shrink-0" /> naveen@unitywebworks.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+917729069137"
                  className="flex items-start gap-2 text-slate-400 hover:text-white"
                >
                  <PhoneCall size={15} className="mt-0.5 shrink-0" /> +91 77290 69137
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/917729069137"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-slate-400 hover:text-white"
                >
                  <MessageCircle size={15} className="mt-0.5 shrink-0" /> WhatsApp us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-xs text-slate-500 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} UnityWebWorks School ERP. Built BUILD · GROW · AUTOMATE.</span>
          <span className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
