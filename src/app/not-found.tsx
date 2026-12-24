import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center font-[Poppins,sans-serif]">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0b2545] text-lg font-bold text-white">
        U
      </div>
      <p className="mt-6 text-sm font-semibold tracking-wide text-orange-500">404</p>
      <h1 className="mt-2 text-3xl font-bold text-[#0b2545] sm:text-4xl">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-4 max-w-md text-slate-500">
        The page you&apos;re looking for may have moved or never existed. Let&apos;s get you back
        on track.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="rounded-md bg-[#0b2545] px-6 py-3 text-sm font-semibold text-white hover:bg-[#123a6b]"
        >
          Back to Home
        </Link>
        <Link
          href="/login"
          className="rounded-md border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:border-[#0b2545] hover:text-[#0b2545]"
        >
          Staff Login
        </Link>
      </div>
    </div>
  );
}
