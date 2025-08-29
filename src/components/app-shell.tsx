"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "../lib/utils";
import { Upload, LayoutGrid, CreditCard, Bell, ListChecks, LineChart, FileText, Settings, SquareGanttChart } from "lucide-react";
import React from "react";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/uploads", label: "Uploads", icon: Upload },
  { href: "/transactions", label: "Transactions", icon: CreditCard },
  { href: "/reconciliation", label: "Reconciliation", icon: SquareGanttChart },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh grid grid-cols-[260px_1fr]">
      <aside className="border-r bg-sidebar text-sidebar-foreground">
        <div className="h-14 flex items-center px-4 text-lg font-semibold">PiRecon</div>
        <nav className="px-2 py-2 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/60"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex flex-col">
        <header className="h-14 border-b flex items-center px-4 gap-3 justify-between">
          <input
            placeholder="Search transactions, rules, or uploads..."
            className="w-full max-w-xl h-9 rounded-md border bg-background px-3 text-sm"
          />
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}


