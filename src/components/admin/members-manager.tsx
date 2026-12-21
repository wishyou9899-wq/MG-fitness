"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Edit3,
  QrCode,
  RefreshCw,
  Search,
  UserPlus,
} from "lucide-react";
import {
  registerMemberAction,
  renewMembershipAction,
  updateMemberDetailsAction,
  updateMembershipStatusAction,
} from "@/app/admin/(protected)/actions";
import {
  MemberQrPassModal,
  type MemberQrPassData,
} from "@/components/admin/member-qr-pass";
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
import { Textarea } from "@/components/ui/textarea";
import { formatInrFromPaise } from "@/lib/utils";

interface MemberRecord {
  id: string;
  memberCode: string;
  qrToken: string;
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  healthNotes: string | null;
  notes: string | null;
  status: "active" | "inactive" | "archived";
  latestMembership: {
    id: string;
    planId: string;
    planName: string;
    status: string;
    effectiveStatus: string | null;
    startDate: string;
    endDate: string;
  } | null;
}

interface PlanOption {
  id: string;
  name: string;
  pricePaise: number;
  durationValue: number;
  durationUnit: string;
}

export function MembersManager({
  members,
  plans,
  todayIst,
}: {
  members: MemberRecord[];
  plans: PlanOption[];
  todayIst: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [pending, setPending] = useState(false);

  // Registration state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [planId, setPlanId] = useState(plans[0]?.id || "");
  const [startDate, setStartDate] = useState(todayIst);
  const [membershipStatus, setMembershipStatus] = useState<"active" | "pending">(
    "active",
  );
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Modals
  const [qrPassMember, setQrPassMember] = useState<MemberQrPassData | null>(
    null,
  );
  const [editingMember, setEditingMember] = useState<MemberRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const matchesQ =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        (m.email?.toLowerCase().includes(q) ?? false);
      const eff = m.latestMembership?.effectiveStatus ?? "none";
      const matchesStatus =
        filterStatus === "all" || eff === filterStatus;
      return matchesQ && matchesStatus;
    });
  }, [filterStatus, members, search]);

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await registerMemberAction({
      fullName,
      phone,
      email,
      planId: planId || undefined,
      startDate,
      membershipStatus,
      emergencyContactName,
      emergencyContactPhone,
      notes,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error });
      return;
    }
    setFeedback({
      type: "ok",
      text: res.message || "Member registered with unique QR pass.",
    });
    setFullName("");
    setPhone("");
    setEmail("");
    setEmergencyContactName("");
    setEmergencyContactPhone("");
    setNotes("");
    router.refresh();
  }

  async function onSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMember) return;
    setPending(true);
    const res = await updateMemberDetailsAction({
      id: editingMember.id,
      fullName: editingMember.fullName,
      phone: editingMember.phone,
      email: editingMember.email || undefined,
      address: editingMember.address || undefined,
      emergencyContactName: editingMember.emergencyContactName || undefined,
      emergencyContactPhone: editingMember.emergencyContactPhone || undefined,
      healthNotes: editingMember.healthNotes || undefined,
      notes: editingMember.notes || undefined,
      status: editingMember.status,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error });
      return;
    }
    setFeedback({ type: "ok", text: "Member updated." });
    setEditingMember(null);
    router.refresh();
  }

  async function handleRenew(memberId: string, defaultPlanId?: string) {
    const chosenPlan = defaultPlanId || plans[0]?.id;
    if (!chosenPlan) {
      setFeedback({
        type: "err",
        text: "Create at least one Membership Plan first before assigning/renewing.",
      });
      return;
    }
    setPending(true);
    const res = await renewMembershipAction(memberId, chosenPlan);
    setPending(false);
    setFeedback(
      res.ok
        ? { type: "ok", text: res.message || "Renewed." }
        : { type: "err", text: res.error },
    );
    router.refresh();
  }

  async function handleStatusChange(
    membershipId: string,
    status: "active" | "frozen" | "cancelled",
  ) {
    setPending(true);
    const res = await updateMembershipStatusAction(membershipId, status);
    setPending(false);
    setFeedback(
      res.ok
        ? { type: "ok", text: res.message || "Updated." }
        : { type: "err", text: res.error },
    );
    router.refresh();
  }

  function exportCsv() {
    const header = [
      "Member Code",
      "Full Name",
      "Phone",
      "Email",
      "Plan",
      "Membership Status",
      "End Date",
    ];
    const rows = filtered.map((m) => [
      m.memberCode,
      m.fullName,
      m.phone,
      m.email || "",
      m.latestMembership?.planName || "",
      m.latestMembership?.effectiveStatus || "none",
      m.latestMembership?.endDate || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mg-fitness-members-${todayIst}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[var(--radius-md)] border border-accent/50 bg-accent/15 px-4 py-3 text-sm text-accent"
              : "rounded-[var(--radius-md)] border border-danger/50 bg-danger/15 px-4 py-3 text-sm text-danger"
          }
        >
          {feedback.text}
        </div>
      )}

      {/* REGISTER NEW ENTRY */}
      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-accent" /> Register New Entry &amp;
            Generate QR Pass
          </CardTitle>
          <CardDescription>
            Every registered member automatically gets a unique member code
            (MGF-XXXXXX) and scannable entry QR pass.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onRegister} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full Name *</Label>
                <Input
                  id="reg-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Member full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">Phone (+91) *</Label>
                <Input
                  id="reg-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email (Optional)</Label>
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@example.com"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-plan">Assign Plan</Label>
                <select
                  id="reg-plan"
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground"
                >
                  <option value="">No plan yet (profile only)</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatInrFromPaise(p.pricePaise)} /{" "}
                      {p.durationValue} {p.durationUnit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-start">Start Date (IST)</Label>
                <Input
                  id="reg-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-status">Initial Membership Status</Label>
                <select
                  id="reg-status"
                  value={membershipStatus}
                  onChange={(e) =>
                    setMembershipStatus(e.target.value as "active" | "pending")
                  }
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground"
                >
                  <option value="active">Active (allow QR entry)</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-ec-name">Emergency Contact Name</Label>
                <Input
                  id="reg-ec-name"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-ec-phone">Emergency Contact Phone</Label>
                <Input
                  id="reg-ec-phone"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-notes">Reception Notes</Label>
                <Input
                  id="reg-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Receipt note, student ID, etc."
                />
              </div>
            </div>

            <Button type="submit" disabled={pending}>
              <UserPlus className="h-4 w-4" />{" "}
              {pending ? "Saving..." : "Register Entry & Create QR"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* MEMBER DIRECTORY */}
      <Card className="border-border-strong">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Members Directory ({filtered.length})</CardTitle>
            <CardDescription>
              Click &ldquo;QR Pass&rdquo; on any member to view, download, or
              print their unique entry QR code.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, phone, or MGF-000001..."
                className="pl-9"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter by membership status"
              className="min-h-11 rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm text-foreground"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
              <option value="frozen">Frozen</option>
              <option value="cancelled">Cancelled</option>
              <option value="none">No Plan</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No members match this filter yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Code</th>
                    <th className="py-2 pr-4">Member</th>
                    <th className="py-2 pr-4">Plan</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">End Date</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((m) => {
                    const eff = m.latestMembership?.effectiveStatus ?? "none";
                    return (
                      <tr key={m.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-accent">
                          {m.memberCode}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-semibold">{m.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            {m.phone}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {m.latestMembership?.planName || "—"}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge
                            variant={
                              eff === "active"
                                ? "success"
                                : eff === "expired" || eff === "cancelled"
                                  ? "destructive"
                                  : eff === "pending" || eff === "frozen"
                                    ? "warning"
                                    : "outline"
                            }
                          >
                            {eff}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs">
                          {m.latestMembership?.endDate || "—"}
                        </td>
                        <td className="py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                setQrPassMember({
                                  id: m.id,
                                  memberCode: m.memberCode,
                                  qrToken: m.qrToken,
                                  fullName: m.fullName,
                                  phone: m.phone,
                                  planName: m.latestMembership?.planName,
                                  endDate: m.latestMembership?.endDate,
                                  statusLabel: eff,
                                })
                              }
                            >
                              <QrCode className="h-3.5 w-3.5" /> QR Pass
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingMember(m)}
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Edit
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={pending}
                              onClick={() =>
                                handleRenew(m.id, m.latestMembership?.planId)
                              }
                            >
                              <RefreshCw className="h-3.5 w-3.5" /> Renew
                            </Button>
                            {m.latestMembership &&
                              eff === "pending" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleStatusChange(
                                      m.latestMembership!.id,
                                      "active",
                                    )
                                  }
                                >
                                  Activate
                                </Button>
                              )}
                            {m.latestMembership && eff === "active" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  handleStatusChange(
                                    m.latestMembership!.id,
                                    "frozen",
                                  )
                                }
                              >
                                Freeze
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <MemberQrPassModal
        member={qrPassMember}
        onClose={() => setQrPassMember(null)}
      />

      {editingMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit member"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <Card className="w-full max-w-lg border-border-strong">
            <CardHeader>
              <CardTitle>Edit {editingMember.fullName}</CardTitle>
              <CardDescription>{editingMember.memberCode}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSaveEdit} className="space-y-3">
                <div className="space-y-1">
                  <Label>Full Name</Label>
                  <Input
                    required
                    value={editingMember.fullName}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        fullName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Phone</Label>
                    <Input
                      required
                      value={editingMember.phone}
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Member Profile Status</Label>
                    <select
                      value={editingMember.status}
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          status: e.target.value as
                            | "active"
                            | "inactive"
                            | "archived",
                        })
                      }
                      className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Notes</Label>
                  <Textarea
                    value={editingMember.notes || ""}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        notes: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingMember(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={pending}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
