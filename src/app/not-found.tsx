import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-3xl border border-[#E8DBC5] bg-white p-10 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-[#B8860B]">
        404
      </p>
      <h1 className="font-display mt-2 text-3xl font-bold text-[#1B1615]">
        Page Not Found
      </h1>
      <p className="mt-2 text-xs text-[#5F5551]">
        The requested HAVENTRA page or approved vendor listing could not be found.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex rounded-xl bg-[#B42318] px-5 py-2.5 text-xs font-semibold text-white"
      >
        Back to Feed
      </Link>
    </div>
  );
}
