"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  deletePlanAction,
  savePlanAction,
} from "@/app/admin/(protected)/actions";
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
import { slugify } from "@/lib/validators";

interface PlanItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  pricePaise: number;
  admissionFeePaise: number;
  durationValue: number;
  durationUnit: "days" | "months";
  planType: "monthly" | "quarterly" | "half_yearly" | "annual" | "custom";
  featuresJson: string;
  badge: string | null;
  isStudentOffer: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function PlansManager({ plans }: { plans: PlanItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [priceRupees, setPriceRupees] = useState("1000");
  const [admissionFeeRupees, setAdmissionFeeRupees] = useState("0");
  const [durationValue, setDurationValue] = useState("1");
  const [durationUnit, setDurationUnit] = useState<"days" | "months">("months");
  const [planType, setPlanType] = useState<PlanItem["planType"]>("monthly");
  const [badge, setBadge] = useState("");
  const [description, setDescription] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [isStudentOffer, setIsStudentOffer] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function loadForEdit(p: PlanItem) {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setPriceRupees(String(p.pricePaise / 100));
    setAdmissionFeeRupees(String(p.admissionFeePaise / 100));
    setDurationValue(String(p.durationValue));
    setDurationUnit(p.durationUnit);
    setPlanType(p.planType);
    setBadge(p.badge || "");
    setDescription(p.description);
    try {
      const arr = JSON.parse(p.featuresJson) as string[];
      setFeaturesText(arr.join("\n"));
    } catch {
      setFeaturesText("");
    }
    setIsStudentOffer(p.isStudentOffer);
    setIsActive(p.isActive);
    setSortOrder(String(p.sortOrder));
  }

  function resetForm() {
    setEditingId(undefined);
    setName("");
    setSlug("");
    setPriceRupees("1000");
    setAdmissionFeeRupees("0");
    setDurationValue("1");
    setDurationUnit("months");
    setPlanType("monthly");
    setBadge("");
    setDescription("");
    setFeaturesText("");
    setIsStudentOffer(false);
    setIsActive(true);
    setSortOrder(String(plans.length + 1));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const features = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await savePlanAction({
      id: editingId,
      name,
      slug: slug || slugify(name),
      description,
      priceRupees: Number(priceRupees),
      admissionFeeRupees: Number(admissionFeeRupees || 0),
      durationValue: Number(durationValue),
      durationUnit,
      planType,
      features,
      badge: badge || undefined,
      isStudentOffer,
      isActive,
      sortOrder: Number(sortOrder || 0),
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Plan saved.");
    resetForm();
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this membership plan?")) return;
    await deletePlanAction(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-accent">
          {feedback}
        </div>
      )}

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle>
            {editingId ? "Edit Membership Plan" : "Add Membership Plan"}
          </CardTitle>
          <CardDescription>
            Plans set here appear immediately on the public /plans and /join
            pages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Plan Name *</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingId) setSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Monthly Student Pass"
                />
              </div>
              <div className="space-y-1">
                <Label>URL Slug *</Label>
                <Input
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  placeholder="monthly-student"
                />
              </div>
              <div className="space-y-1">
                <Label>Price (INR ₹) *</Label>
                <Input
                  type="number"
                  min={0}
                  required
                  value={priceRupees}
                  onChange={(e) => setPriceRupees(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1">
                <Label>Duration *</Label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={durationValue}
                  onChange={(e) => setDurationValue(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Unit</Label>
                <select
                  value={durationUnit}
                  onChange={(e) =>
                    setDurationUnit(e.target.value as "days" | "months")
                  }
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                >
                  <option value="months">Months</option>
                  <option value="days">Days</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Plan Type</Label>
                <select
                  value={planType}
                  onChange={(e) =>
                    setPlanType(e.target.value as PlanItem["planType"])
                  }
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="half_yearly">Half Yearly</option>
                  <option value="annual">Annual</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Badge (Optional)</Label>
                <Input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Most Popular"
                />
              </div>
              <div className="space-y-1">
                <Label>Registration / Admission Fee (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  value={admissionFeeRupees}
                  onChange={(e) => setAdmissionFeeRupees(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short overview of this plan"
                />
              </div>
              <div className="space-y-1">
                <Label>Features (one per line)</Label>
                <Textarea
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder={"Full gym floor access\nLocker & changing room\nTrainer orientation"}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isStudentOffer}
                  onChange={(e) => setIsStudentOffer(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                LPU / Student Offer
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                Active (visible on public website)
              </label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                <Plus className="h-4 w-4" />{" "}
                {editingId ? "Update Plan" : "Create Plan"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <Card key={p.id} className="border-border-strong">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{p.name}</CardTitle>
                  <Badge variant={p.isActive ? "success" : "outline"}>
                    {p.isActive ? "Active" : "Hidden"}
                  </Badge>
                </div>
                <CardDescription>
                  {formatInrFromPaise(p.pricePaise)} / {p.durationValue}{" "}
                  {p.durationUnit} &middot; Order #{p.sortOrder}
                </CardDescription>
              </div>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => loadForEdit(p)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(p.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
