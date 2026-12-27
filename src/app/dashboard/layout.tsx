import { auth, signOut } from "@/auth";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Wallet,
  CalendarCheck,
  UserCog,
  FileText,
  MessageCircle,
  LogOut,
  UserPlus,
  CalendarDays,
  BookOpen,
  Bus,
  Library,
  ShieldCheck,
  Bot,
  Settings,
  KeyRound,
  GraduationCap,
  SlidersHorizontal,
  CalendarX,
  Megaphone,
  Upload,
} from "lucide-react";

const navGroups = [
  {
    label: null,
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Core",
    items: [
      { href: "/dashboard/students", label: "Students & Admissions", icon: Users },
      { href: "/dashboard/students/import", label: "Import Students", icon: Upload },
      { href: "/dashboard/fees", label: "Fee Management", icon: Wallet },
      { href: "/dashboard/exams", label: "Exams & Report Cards", icon: GraduationCap },
      { href: "/dashboard/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/dashboard/leave", label: "Leave Applications", icon: CalendarX },
      { href: "/dashboard/staff", label: "Staff", icon: UserCog },
      { href: "/dashboard/certificates", label: "Certificates", icon: FileText },
      { href: "/dashboard/circulars", label: "Circulars", icon: Megaphone },
      { href: "/dashboard/whatsapp", label: "WhatsApp Log", icon: MessageCircle },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/dashboard/enquiries", label: "Admission Enquiries", icon: UserPlus },
      { href: "/dashboard/timetable", label: "Timetable", icon: CalendarDays },
      { href: "/dashboard/homework", label: "Homework", icon: BookOpen },
      { href: "/dashboard/transport", label: "Transport", icon: Bus },
      { href: "/dashboard/library", label: "Library", icon: Library },
      { href: "/dashboard/udise", label: "UDISE+ Compliance", icon: ShieldCheck },
    ],
  },
  {
    label: "AI & Moat",
    items: [
      { href: "/dashboard/ai-assistant", label: "AI Assistant", icon: Bot },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/dashboard/settings/whatsapp", label: "Connect WhatsApp", icon: Settings, adminOnly: true },
      { href: "/dashboard/settings/payments", label: "Online Fee Payments", icon: Wallet, adminOnly: true },
      { href: "/dashboard/settings/grades", label: "Grade Bands", icon: SlidersHorizontal, adminOnly: true },
      { href: "/dashboard/settings/password", label: "Change Password", icon: KeyRound },
    ],
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
            S
          </div>
          <span className="font-semibold text-slate-900">School ERP</span>
        </div>

        <nav className="flex-1 space-y-4 px-3 py-4">
          {navGroups.map((group, i) => (
            <div key={i} className="space-y-1">
              {group.label && (
                <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {group.label}
                </div>
              )}
              {group.items.filter((item) => isAdmin || !("adminOnly" in item)).map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 px-2 text-xs text-slate-500">
            Signed in as
            <div className="font-medium text-slate-700">
              {session?.user?.name ?? session?.user?.email}
            </div>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
