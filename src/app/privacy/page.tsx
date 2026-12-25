import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | UnityWebWorks School ERP",
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white font-[Poppins,sans-serif]">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b2545] text-sm font-bold text-white">
              U
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0b2545]">UnityWebWorks</div>
              <div className="-mt-1 text-xs text-slate-500">School ERP</div>
            </div>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0b2545]">
            <ArrowLeft size={15} /> Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14 text-slate-700">
        <h1 className="text-3xl font-bold text-[#0b2545]">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 15, 2026</p>

        <p className="mt-6 leading-relaxed">
          UnityWebWorks (&quot;we&quot;, &quot;us&quot;) provides the School ERP platform
          (&quot;Service&quot;) to schools (&quot;Customer&quot;, &quot;School&quot;) to manage
          students, staff, fees, attendance and parent communication. This policy explains what
          data we collect, why, and how it is protected when a School uses the Service.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">1. Who controls the data</h2>
        <p className="mt-3 leading-relaxed">
          The School is the data controller for student, parent and staff records entered into
          the Service. UnityWebWorks acts as a data processor, storing and processing that data
          only to provide the Service to the School, and only on the School&apos;s instructions.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">2. What we collect</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>
            <span className="font-medium">Student records:</span> name, date of birth, gender,
            class/section, admission details, attendance, fee and academic history, entered by
            the School.
          </li>
          <li>
            <span className="font-medium">Parent/guardian details:</span> name and WhatsApp/phone
            number, used for portal login (OTP) and for sending attendance, fee and school alerts.
          </li>
          <li>
            <span className="font-medium">Staff accounts:</span> name, email, phone, designation
            and role, used for login and to control what each staff member can see or do.
          </li>
          <li>
            <span className="font-medium">Usage data:</span> login activity and basic technical
            logs (IP address, timestamps), used for security, rate-limiting and troubleshooting.
          </li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">3. How data is used</h2>
        <p className="mt-3 leading-relaxed">Data is used only to:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>Run the ERP features the School uses — admissions, attendance, fees, timetable, homework, library, transport, certificates.</li>
          <li>Send WhatsApp messages the School configures (OTPs, absence alerts, fee reminders) via the School&apos;s own connected WhatsApp Business number.</li>
          <li>Keep each School&apos;s records isolated from every other School on the platform.</li>
          <li>Secure accounts — rate-limiting logins/OTPs, detecting suspicious activity, and enforcing role-based access.</li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">4. We do not sell your data</h2>
        <p className="mt-3 leading-relaxed">
          We do not sell, rent or share School, student, parent or staff data with third parties
          for marketing or advertising purposes. Data is shared only with the service providers
          strictly needed to run the platform — for example, our hosting/database provider, our
          email provider for password resets, and Meta/WhatsApp for message delivery through the
          number the School itself connects.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">5. Data security</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>Data is encrypted in transit (HTTPS) and at rest.</li>
          <li>Passwords are never stored in plain text.</li>
          <li>Role-based access ensures staff see only what their role permits.</li>
          <li>Automated daily backups protect against data loss.</li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">6. Data retention and deletion</h2>
        <p className="mt-3 leading-relaxed">
          We retain School data for as long as the School&apos;s subscription is active, plus a
          reasonable backup period afterwards. A School may request export or deletion of its
          data at any time by contacting us; we will act on that request within a reasonable
          time, subject to any legal retention requirements (for example, UDISE+ reporting
          obligations the School itself is subject to).
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">7. Parents and students</h2>
        <p className="mt-3 leading-relaxed">
          Parent and student accounts are created and managed by the School, not by
          UnityWebWorks directly. Questions about a specific child&apos;s or parent&apos;s data
          should be directed to the School first; we support the School in responding to those
          requests.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">8. Changes to this policy</h2>
        <p className="mt-3 leading-relaxed">
          We may update this policy as the Service evolves. Material changes will be
          communicated to Schools using the Service.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">9. Contact</h2>
        <p className="mt-3 leading-relaxed">
          Questions about this policy or a data request can be sent to{" "}
          <a href="mailto:naveen@unitywebworks.com" className="font-medium text-[#0b2545] underline">
            naveen@unitywebworks.com
          </a>{" "}
          or +91 77290 69137.
        </p>
      </main>
    </div>
  );
}
