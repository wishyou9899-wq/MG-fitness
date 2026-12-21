"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, QrCode, X } from "lucide-react";
import type { AdminRole } from "@/db/schema";
import { ADMIN_NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function AdminSidebarNav({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleLinks = ADMIN_NAV_LINKS.filter((item) => {
    if (role === "staff") {
      return (
        item.href !== "/admin/settings" &&
        item.href !== "/admin/audit-log" &&
        item.href !== "/admin/content"
      );
    }
    return true;
  });

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  }

  const navList = (
    <ul className="space-y-1">
      {visibleLinks.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-accent/15 text-accent border border-accent/30"
                  : "text-foreground-secondary hover:bg-elevated hover:text-foreground",
              )}
            >
              {item.href === "/admin/check-in" && (
                <QrCode className="h-4 w-4 shrink-0 text-accent" />
              )}
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="mt-3 flex items-center justify-between gap-2 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          Menu
        </Button>
        <div className="flex items-center gap-2">
          <Button asChild size="sm">
            <Link href="/admin/check-in">
              <QrCode className="h-4 w-4" /> Scan QR
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile admin navigation" className="mt-4 border-t border-border pt-3 lg:hidden">
          {navList}
        </nav>
      )}

      <div className="mt-6 hidden lg:flex lg:flex-col lg:gap-6">
        <nav aria-label="Admin navigation">{navList}</nav>
        <div className="space-y-2 border-t border-border pt-4">
          <Link
            href="/"
            className="flex min-h-10 items-center rounded-[var(--radius-sm)] px-3 text-xs font-medium text-muted-foreground hover:bg-elevated hover:text-accent"
          >
            &larr; View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex min-h-10 w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium text-danger hover:bg-danger/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </>
  );
}
