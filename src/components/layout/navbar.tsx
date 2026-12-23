import Link from "next/link";
import { ArrowRight, Gauge } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-teal-300">
            <Gauge className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base tracking-tight">
            TokenTrim{" "}
            <span className="font-normal text-navy-500">by Meterline</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-navy-600 hover:text-navy-900 transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="/#providers"
            className="text-sm font-medium text-navy-600 hover:text-navy-900 transition-colors"
          >
            Supported Models
          </Link>
          <Link
            href="/#faq"
            className="text-sm font-medium text-navy-600 hover:text-navy-900 transition-colors"
          >
            FAQ
          </Link>
          <Link
            href="/privacy"
            className="text-sm font-medium text-navy-600 hover:text-navy-900 transition-colors"
          >
            Privacy
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Analyze My LLM Costs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
