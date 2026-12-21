"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Save, Shield, UserPlus } from "lucide-react";
import {
  changeOwnPasswordAction,
  createAdminAccountAction,
  saveWebsiteSettingsAction,
  toggleAdminActiveAction,
} from "@/app/admin/(protected)/actions";
import type { AdminRole } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SettingRow {
  key: string;
  value: string;
  category: string;
  label: string;
  isRequired: boolean;
}

interface AdminRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export function SettingsManager({
  settings,
  admins,
  currentRole,
}: {
  settings: SettingRow[];
  admins: AdminRow[];
  currentRole: AdminRole;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(settings.map((s) => [s.key, s.value])),
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // New admin form (owner only)
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("staff");

  // Own password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");

  async function onSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const payload = settings.map((s) => ({
      key: s.key,
      value: values[s.key] ?? "",
    }));
    const res = await saveWebsiteSettingsAction(payload);
    setPending(false);
    setFeedback(res.ok ? res.message || "Settings updated." : res.error);
    router.refresh();
  }

  async function onCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await createAdminAccountAction({
      name: newName,
      email: newEmail,
      password: newPassword,
      role: newRole,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Admin created.");
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    router.refresh();
  }

  async function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await changeOwnPasswordAction({
      currentPassword,
      newPassword: nextPassword,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Password changed.");
    setCurrentPassword("");
    setNextPassword("");
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
          {feedback}
        </div>
      )}

      {currentRole === "owner" && (
        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle>Business &amp; Website Settings</CardTitle>
            <CardDescription>
              Every field edited here updates the public website immediately.
              Unset required items are hidden gracefully on the public site
              until filled.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSaveSettings} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {settings.map((s) => (
                  <div key={s.key} className="space-y-1">
                    <Label htmlFor={`setting-${s.key}`}>
                      {s.label}{" "}
                      {s.isRequired && (
                        <span className="text-accent">*</span>
                      )}
                    </Label>
                    <Input
                      id={`setting-${s.key}`}
                      value={values[s.key] ?? ""}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [s.key]: e.target.value,
                        }))
                      }
                      placeholder={
                        s.isRequired ? `[Add verified ${s.label}]` : ""
                      }
                    />
                  </div>
                ))}
              </div>
              <Button type="submit" disabled={pending}>
                <Save className="h-4 w-4" /> Save All Settings
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {currentRole === "owner" && (
        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-accent" /> Admin &amp; Staff
              Accounts
            </CardTitle>
            <CardDescription>
              Only owners can create or deactivate staff accounts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={onCreateAdmin} className="grid gap-3 sm:grid-cols-4">
              <Input
                required
                placeholder="Staff Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <Input
                required
                type="email"
                placeholder="staff@mgfitnessgym.in"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <Input
                required
                type="password"
                placeholder="Min 10 chars + number"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <div className="flex gap-2">
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="min-h-11 flex-1 rounded-[var(--radius-md)] border border-border-strong bg-canvas px-2 text-sm"
                >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                  <option value="owner">Owner</option>
                </select>
                <Button type="submit" disabled={pending}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="divide-y divide-border">
              {admins.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">
                      {a.name}{" "}
                      <Badge className="ml-1 capitalize">{a.role}</Badge>
                    </p>
                    <p className="text-xs text-muted-foreground">{a.email}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={a.isActive ? "outline" : "default"}
                    onClick={async () => {
                      await toggleAdminActiveAction(a.id, !a.isActive);
                      router.refresh();
                    }}
                  >
                    {a.isActive ? "Deactivate" : "Reactivate"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-accent" /> Change Your Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onChangePassword} className="grid gap-3 sm:grid-cols-3">
            <Input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              required
              placeholder="New password (10+ chars)"
              value={nextPassword}
              onChange={(e) => setNextPassword(e.target.value)}
            />
            <Button type="submit" disabled={pending}>
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
