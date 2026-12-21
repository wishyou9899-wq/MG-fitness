import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand/brand-logo";
import { AdminSidebarNav } from "@/components/admin/admin-sidebar-nav";
import { Badge } from "@/components/ui/badge";
import { getCurrentAdmin } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const actor = await getCurrentAdmin();
  if (!actor) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-dvh bg-canvas text-foreground lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-border bg-surface p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 lg:block">
          <Link href="/admin" className="inline-flex items-center">
            <BrandLogo />
          </Link>
          <div className="mt-0 flex items-center gap-2 lg:mt-3">
            <Badge className="capitalize">{actor.role}</Badge>
            <span className="truncate text-xs text-muted-foreground">
              {actor.name}
            </span>
          </div>
        </div>

        <AdminSidebarNav role={actor.role} />
      </aside>

      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
