"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2, UploadCloud } from "lucide-react";
import {
  deleteGalleryItemAction,
  saveGalleryItemAction,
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

interface GalleryRow {
  id: string;
  type: "image" | "video";
  cloudinaryPublicId: string | null;
  secureUrl: string;
  caption: string;
  altText: string;
  category: "equipment" | "workouts" | "transformations" | "events";
  isActive: boolean;
  sortOrder: number;
}

export function GalleryManager({ items }: { items: GalleryRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [type, setType] = useState<"image" | "video">("image");
  const [secureUrl, setSecureUrl] = useState("");
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState("");
  const [caption, setCaption] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState<GalleryRow["category"]>("equipment");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function edit(g: GalleryRow) {
    setEditingId(g.id);
    setType(g.type);
    setSecureUrl(g.secureUrl);
    setCloudinaryPublicId(g.cloudinaryPublicId || "");
    setCaption(g.caption);
    setAltText(g.altText);
    setCategory(g.category);
    setSortOrder(String(g.sortOrder));
    setIsActive(g.isActive);
  }

  function reset() {
    setEditingId(undefined);
    setType("image");
    setSecureUrl("");
    setCloudinaryPublicId("");
    setCaption("");
    setAltText("");
    setCategory("equipment");
    setSortOrder(String(items.length + 1));
    setIsActive(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);

    try {
      const sigRes = await fetch("/api/admin/cloudinary-signature", {
        method: "POST",
      });
      const sigData = (await sigRes.json()) as {
        error?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
        cloudName?: string;
        apiKey?: string;
      };
      if (!sigRes.ok || !sigData.signature || !sigData.cloudName) {
        setFeedback(
          sigData.error ||
            "Cloudinary is not configured yet — you can paste a hosted media URL below.",
        );
        setUploading(false);
        return;
      }

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", sigData.apiKey!);
      form.append("timestamp", String(sigData.timestamp!));
      form.append("signature", sigData.signature);
      form.append("folder", sigData.folder!);

      const resourceType = file.type.startsWith("video/") ? "video" : "image";
      const upRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sigData.cloudName}/${resourceType}/upload`,
        { method: "POST", body: form },
      );
      const upJson = (await upRes.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };
      if (!upRes.ok || !upJson.secure_url) {
        setFeedback(upJson.error?.message || "Cloudinary upload failed.");
      } else {
        setType(resourceType);
        setSecureUrl(upJson.secure_url);
        setCloudinaryPublicId(upJson.public_id || "");
        setFeedback("Uploaded to Cloudinary! Enter alt text and save.");
      }
    } catch {
      setFeedback("Upload failed. Check network or Cloudinary settings.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await saveGalleryItemAction({
      id: editingId,
      type,
      cloudinaryPublicId: cloudinaryPublicId || undefined,
      secureUrl,
      caption,
      altText,
      category,
      sortOrder: Number(sortOrder || 0),
      isActive,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Media saved.");
    reset();
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this gallery item?")) return;
    await deleteGalleryItemAction(id);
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
            {editingId ? "Edit Gallery Item" : "Add Gallery Media"}
          </CardTitle>
          <CardDescription>
            Upload via signed Cloudinary upload (once Cloudinary env vars are
            set) or paste an image/video URL. Alt text is required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-dashed border-border-strong bg-canvas p-4">
              <Label htmlFor="cloudinary-upload" className="flex items-center gap-2 cursor-pointer">
                <UploadCloud className="h-4 w-4 text-accent" />
                {uploading ? "Uploading..." : "Upload File to Cloudinary"}
              </Label>
              <input
                id="cloudinary-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                onChange={handleFileUpload}
                disabled={uploading}
                className="mt-2 block text-xs text-muted-foreground"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <Label>Media URL *</Label>
                <Input
                  required
                  value={secureUrl}
                  onChange={(e) => setSecureUrl(e.target.value)}
                  placeholder="/brand/mg-fitness-signage.jpg or https://res.cloudinary.com/..."
                />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as GalleryRow["category"])
                  }
                  className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                >
                  <option value="equipment">Equipment</option>
                  <option value="workouts">Workouts</option>
                  <option value="transformations">Transformations</option>
                  <option value="events">Events</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Alt Text (Required) *</Label>
                <Input
                  required
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Squat rack and free weight area"
                />
              </div>
              <div className="space-y-1">
                <Label>Caption (Optional)</Label>
                <Input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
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

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#22c55e]"
              />
              Published in public gallery
            </label>

            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                <Plus className="h-4 w-4" />{" "}
                {editingId ? "Update Media" : "Save Media"}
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((g) => (
          <Card key={g.id} className="overflow-hidden border-border-strong">
            <div className="aspect-[4/3] bg-elevated">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.secureUrl}
                alt={g.altText}
                className="h-full w-full object-cover"
              />
            </div>
            <CardHeader className="flex flex-row items-start justify-between gap-2 p-4">
              <div>
                <p className="text-sm font-semibold">{g.altText}</p>
                <div className="mt-1 flex gap-1.5">
                  <Badge variant="secondary">{g.category}</Badge>
                  <Badge variant={g.isActive ? "success" : "outline"}>
                    {g.isActive ? "Published" : "Hidden"}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => edit(g)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(g.id)}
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
