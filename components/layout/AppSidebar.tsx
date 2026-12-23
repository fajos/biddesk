"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Building2,
  CreditCard,
  FileCheck2,
  FolderKanban,
  HelpCircle,
  LogOut,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  userName: string;
  userEmail: string;
  plan: string;
  exportCredits: number;
}

const navItems = [
  { href: "/dashboard", label: "Proposals & Bids", icon: FolderKanban },
  { href: "/proposals/new", label: "New Proposal", icon: PlusCircle },
  { href: "/profile", label: "Company Profile", icon: Building2 },
  { href: "/billing", label: "Billing & Packs", icon: CreditCard },
  { href: "/support", label: "Help & Support", icon: HelpCircle },
];

export function AppSidebar({ userName, userEmail, plan, exportCredits }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-6">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <img
            src="/logo-mark.png"
            alt="BidDesk logo"
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Bid<span className="text-teal-700">Desk</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/dashboard" && pathname.startsWith("/proposals/") && pathname !== "/proposals/new");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-teal-50 text-teal-800 font-semibold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <item.icon className={cn("h-4 w-4", isActive ? "text-teal-700" : "text-slate-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Plan & Credits Status Card */}
      <div className="mx-4 mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {plan === "pro" ? "Agency Pro" : "Free / Pack"}
          </span>
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
        </div>
        <p className="mt-1.5 text-sm font-semibold text-slate-900">
          {plan === "pro"
            ? "Unlimited Exports"
            : `${exportCredits} Export Credit${exportCredits === 1 ? "" : "s"}`}
        </p>
        {plan !== "pro" && (
          <Link
            href="/billing"
            className="mt-3 block rounded-lg bg-teal-700 py-1.5 text-center text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
          >
            Get Export Pack
          </Link>
        )}
      </div>

      {/* User Footer */}
      <div className="flex items-center justify-between border-t border-slate-200 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{userName}</p>
          <p className="truncate text-xs text-slate-500">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          title="Sign out"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
