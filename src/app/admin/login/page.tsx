import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand/brand-logo";
import { AdminLoginForm } from "@/components/admin/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentAdmin } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const actor = await getCurrentAdmin();
  if (actor) {
    redirect("/admin");
  }
  const params = await searchParams;
  const nextPath = params.next || "/admin";

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-athletic-grid px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-4 inline-flex">
            <BrandLogo />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Staff &amp; Management Portal
          </p>
        </div>

        <Card className="border-border-strong shadow-[0_0_40px_rgba(34,197,94,0.12)]">
          <CardHeader>
            <CardTitle>Admin Sign In</CardTitle>
            <CardDescription>
              Sign in with your authorized MG Fitness GYM staff account to
              manage members, QR check-ins, plans, and site content.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AdminLoginForm nextPath={nextPath} />
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs text-muted-foreground hover:text-accent transition-colors"
          >
            &larr; Return to MG Fitness GYM public site
          </Link>
        </div>
      </div>
    </div>
  );
}
