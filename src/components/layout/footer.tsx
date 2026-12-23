import Link from "next/link";
import { Gauge } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="flex items-center gap-2 font-semibold text-navy-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-teal-300">
                <Gauge className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>TokenTrim by Meterline</span>
            </Link>
            <p className="text-sm text-navy-500 max-w-md">
              Deterministic LLM API cost analyzer. Built for engineering teams
              who want verifiable savings without guesswork.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-navy-600">
            <Link href="/analyze" className="hover:text-navy-900">
              Cost Analyzer
            </Link>
            <Link href="/#how-it-works" className="hover:text-navy-900">
              Methodology
            </Link>
            <Link href="/#faq" className="hover:text-navy-900">
              FAQ
            </Link>
            <Link href="/privacy" className="hover:text-navy-900">
              Privacy Policy
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-navy-100 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-navy-400">
          <p>
            © {new Date().getFullYear()} Meterline (fictional company for the
            LLM Cost Optimizer assignment).
          </p>
          <p>
            All model prices trace to official provider pricing pages. No login
            required.
          </p>
        </div>
      </div>
    </footer>
  );
}
