"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  deleteTrainerAction,
  saveTrainerAction,
} from "@/app/admin/(protected)/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TrainerItem {
  id: string;
  name: string;
  photoUrl: string | null;
  specialization: string;
  experienceYears: number;
  bio: string;
  certifications: string | null;
  contactPhone: string | null;
  hasPhotoConsent: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function TrainersManager({ trainers }: { trainers: TrainerItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experienceYears, setExperienceYears] = useState("2");
  const [bio, setBio] = useState("");
  const [certifications, setCertifications] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [hasPhotoConsent, setHasPhotoConsent] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function edit(t: TrainerItem) {
    setEditingId(t.id);
    setName(t.name);
    setSpecialization(t.specialization);
    setExperienceYears(String(t.experienceYears));
    setBio(t.bio);
    setCertifications(t.certifications || "");
    setPhotoUrl(t.photoUrl || "");
    setContactPhone(t.contactPhone || "");
    setHasPhotoConsent(t.hasPhotoConsent);
    setIsActive(t.isActive);
    setSortOrder(String(t.sortOrder));
  }

  function reset() {
    setEditingId(undefined);
    setName("");
    setSpecialization("");
    setExperienceYears("2");
    setBio("");
    setCertifications("");
    setPhotoUrl("");
    setContactPhone("");
    setHasPhotoConsent(false);
    setIsActive(true);
    setSortOrder(String(trainers.length + 1));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await saveTrainerAction({
      id: editingId,
      name,
      specialization,
      experienceYears: Number(experienceYears || 0),
      bio,
      certifications: certifications || undefined,
      photoUrl: photoUrl || undefined,
      contactPhone: contactPhone || undefined,
      hasPhotoConsent,
      isActive,
      sortOrder: Number(sortOrder || 0),
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Trainer saved.");
    reset();
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Remove this trainer?")) return;
    await deleteTrainerAction(id);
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
          <CardTitle>{editingId ? "Edit Trainer" : "Add Trainer"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Trainer Name *</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Specialization *</Label>
                <Input
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Strength & Hypertrophy"
                />
              </div>
              <div className="space-y-1">
                <Label>Years Experience</Label>
                <Input
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Bio *</Label>
              <Textarea
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Certifications (Optional)</Label>
                <Input
                  value={certifications}
                  onChange={(e) => setCertifications(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Photo URL (Optional)</Label>
                <Input
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                />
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

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPhotoConsent}
                  onChange={(e) => setHasPhotoConsent(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                Written photo publication consent obtained
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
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
                {editingId ? "Update Trainer" : "Add Trainer"}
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
        {trainers.map((t) => (
          <Card key={t.id} className="border-border-strong">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{t.name}</CardTitle>
                  <Badge variant={t.isActive ? "success" : "outline"}>
                    {t.isActive ? "Active" : "Hidden"}
                  </Badge>
                </div>
                <CardDescription>
                  {t.specialization} &middot; {t.experienceYears} yrs
                </CardDescription>
              </div>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => edit(t)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(t.id)}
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
