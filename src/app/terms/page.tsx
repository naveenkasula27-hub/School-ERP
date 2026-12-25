import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Terms of Service | UnityWebWorks School ERP",
};

export default function TermsOfService() {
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
        <h1 className="text-3xl font-bold text-[#0b2545]">Terms of Service</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 15, 2026</p>

        <p className="mt-6 leading-relaxed">
          These Terms of Service (&quot;Terms&quot;) govern use of the UnityWebWorks School ERP
          platform (&quot;Service&quot;) by a school and its authorized staff, students and
          parents (together, &quot;you&quot;). By creating an account or using the Service, you
          agree to these Terms.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">1. The Service</h2>
        <p className="mt-3 leading-relaxed">
          UnityWebWorks provides a cloud-based school management platform covering admissions,
          attendance, fees, timetable, homework, library, transport, certificates, a parent
          portal, and WhatsApp-based parent communication through the School&apos;s own connected
          WhatsApp Business number.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">2. Accounts and access</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>The School&apos;s admin account is responsible for creating and managing staff accounts and setting role-based permissions.</li>
          <li>Each user is responsible for keeping their login credentials confidential and for all activity under their account.</li>
          <li>Parents and students access the parent portal via WhatsApp number and one-time code (OTP), issued and managed by the School.</li>
          <li>We may suspend an account that we reasonably believe is being used to compromise the security of the Service or another School&apos;s data.</li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">3. School&apos;s responsibilities</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
          <li>The School is responsible for the accuracy of data it enters (student, staff, fee and attendance records).</li>
          <li>The School is responsible for obtaining any consent from parents/guardians required to send them WhatsApp messages and to process student data, as applicable under local law.</li>
          <li>The School must comply with Meta&apos;s WhatsApp Business Messaging policies when sending messages through its connected WhatsApp number.</li>
          <li>The School remains responsible for any statutory reporting (e.g. UDISE+) it is subject to; the Service&apos;s export feature is a tool to assist, not a substitute for the School&apos;s own compliance obligations.</li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">4. Fees and billing</h2>
        <p className="mt-3 leading-relaxed">
          Pricing is quoted per School based on the modules in use, as agreed separately in
          writing (email or WhatsApp) between the School and UnityWebWorks. Access may be
          suspended if payment for an agreed billing period is not received, after reasonable
          notice.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">5. Data ownership and privacy</h2>
        <p className="mt-3 leading-relaxed">
          All student, staff and parent data entered into the Service belongs to the School. We
          process it only to provide the Service, as described in our{" "}
          <Link href="/privacy" className="font-medium text-[#0b2545] underline">
            Privacy Policy
          </Link>
          . We do not sell School data to third parties.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">6. Availability and support</h2>
        <p className="mt-3 leading-relaxed">
          We aim to keep the Service available and backed up daily, but the Service is provided
          on an &quot;as available&quot; basis without guaranteeing uninterrupted access. Support
          is available via WhatsApp and email for all active accounts.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">7. Acceptable use</h2>
        <p className="mt-3 leading-relaxed">
          You agree not to misuse the Service — including attempting to access another
          School&apos;s data, bypassing security controls, or using the Service to send
          unsolicited or unlawful messages.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">8. Termination</h2>
        <p className="mt-3 leading-relaxed">
          Either party may end the arrangement with reasonable written notice. On termination,
          the School may request an export of its data within a reasonable period, after which
          it will be deleted in line with our{" "}
          <Link href="/privacy" className="font-medium text-[#0b2545] underline">
            Privacy Policy
          </Link>
          .
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">9. Limitation of liability</h2>
        <p className="mt-3 leading-relaxed">
          The Service is a tool to help the School manage its operations; the School remains
          responsible for decisions made using it. To the extent permitted by law, UnityWebWorks
          is not liable for indirect or consequential losses arising from use of the Service.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">10. Changes to these Terms</h2>
        <p className="mt-3 leading-relaxed">
          We may update these Terms as the Service evolves. Continued use of the Service after an
          update constitutes acceptance of the revised Terms.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-[#0b2545]">11. Contact</h2>
        <p className="mt-3 leading-relaxed">
          Questions about these Terms can be sent to{" "}
          <a href="mailto:naveen@unitywebworks.com" className="font-medium text-[#0b2545] underline">
            naveen@unitywebworks.com
          </a>{" "}
          or +91 77290 69137.
        </p>
      </main>
    </div>
  );
}
