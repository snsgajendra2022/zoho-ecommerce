import Link from "next/link";
import { FiHome, FiArrowLeft } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center bg-[#FAFAFA] px-6 py-24">
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-10 max-w-md w-full text-center shadow-sm">
        {/* 404 badge */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#F5F5F5] text-[#171717] text-2xl font-black mb-6">
          404
        </div>

        <h1 className="text-2xl font-bold text-[#171717] mb-2">
          Page not found
        </h1>
        <p className="text-sm text-[#737373] leading-relaxed mb-8">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been
          moved, deleted, or never existed.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            href="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#000000] text-white font-medium text-sm transition-colors shadow-subtle"
          >
            <FiHome />
            Go Home
          </Link>
          <Link
            href="/shop"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#E5E5E5] text-[#171717] font-medium text-sm transition-colors"
          >
            <FiArrowLeft />
            Browse Shop
          </Link>
        </div>
      </div>
    </main>
  );
}