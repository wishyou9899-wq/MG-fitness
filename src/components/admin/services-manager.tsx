"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  deleteServiceAction,
  saveServiceAction,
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
import { slugify } from "@/lib/validators";

interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  iconName: string;
  isActive: boolean;
  sortOrder: number;
}

export function ServicesManager({ services }: { services: ServiceItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [iconName, setIconName] = useState("Dumbbell");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function edit(s: ServiceItem) {
    setEditingId(s.id);
    setTitle(s.title);
    setSlug(s.slug);
    setShortDescription(s.shortDescription);
    setLongDescription(s.longDescription);
    setIconName(s.iconName);
    setSortOrder(String(s.sortOrder));
    setIsActive(s.isActive);
  }

  function reset() {
    setEditingId(undefined);
    setTitle("");
    setSlug("");
    setShortDescription("");
    setLongDescription("");
    setIconName("Dumbbell");
    setSortOrder(String(services.length + 1));
    setIsActive(true);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await saveServiceAction({
      id: editingId,
      title,
      slug: slug || slugify(title),
      shortDescription,
      longDescription,
      iconName,
      sortOrder: Number(sortOrder || 0),
      isActive,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Service saved.");
    reset();
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this service?")) return;
    await deleteServiceAction(id);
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
          <CardTitle>{editingId ? "Edit Service" : "Add Service"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-1 sm:col-span-2">
                <Label>Title *</Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingId) setSlug(slugify(e.target.value));
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label>Slug *</Label>
                <Input
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <Label>Icon</Label>
                <select
                  value={iconName}
                  onChange={(e) => setIconName(e.target.value)}
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                >
                  <option value="Dumbbell">Dumbbell</option>
                  <option value="Flame">Flame</option>
                  <option value="HeartPulse">HeartPulse</option>
                  <option value="UserCheck">UserCheck</option>
                  <option value="TrendingDown">TrendingDown</option>
                  <option value="Zap">Zap</option>
                  <option value="Activity">Activity</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>Short Description *</Label>
              <Input
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label>Detailed Description *</Label>
              <Textarea
                required
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div className="w-28 space-y-1">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
              <label className="mt-5 flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                Active on site
              </label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                <Plus className="h-4 w-4" />{" "}
                {editingId ? "Update Service" : "Add Service"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((s) => (
          <Card key={s.id} className="border-border-strong">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{s.title}</CardTitle>
                  <Badge variant={s.isActive ? "success" : "outline"}>
                    {s.isActive ? "Active" : "Hidden"}
                  </Badge>
                </div>
                <CardDescription>
                  /{s.slug} &middot; Order #{s.sortOrder}
                </CardDescription>
              </div>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => edit(s)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(s.id)}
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
