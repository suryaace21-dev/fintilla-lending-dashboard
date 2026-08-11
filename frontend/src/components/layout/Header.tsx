"use client";

import { usePathname } from "next/navigation";
import { navItems, isNavItemActive } from "@/lib/navigation";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();
  const activeItem = navItems.find((item) => isNavItemActive(pathname, item.href));

  // Keep the dashboard's original heading text unchanged; other pages use
  // their nav label so the header reflects whichever route is active.
  const title = !activeItem || activeItem.href === "/" ? "Lending Dashboard" : activeItem.label;
  const subtitle = activeItem?.description ?? "Overview of loan applications and portfolio health";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle navigation"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div>
          <h1 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-900">Loan Officer</p>
          <p className="text-xs text-slate-500">Fintilla Bank</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
          LO
        </div>
      </div>
    </header>
  );
}
