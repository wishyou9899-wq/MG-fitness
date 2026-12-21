"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import {
  saveContentSectionAction,
  saveLegalPageAction,
} from "@/app/admin/(protected)/actions";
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

interface SectionRow {
  sectionKey: string;
  title: string;
  subtitle: string;
  body: string;
  metadataJson: string;
}

interface LegalRow {
  slug: string;
  title: string;
  contentMarkdown: string;
}

export function ContentManager({
  sections,
  legalPages,
}: {
  sections: SectionRow[];
  legalPages: LegalRow[];
}) {
  const router = useRouter();
  const [secState, setSecState] = useState<Record<string, SectionRow>>(
    Object.fromEntries(sections.map((s) => [s.sectionKey, s])),
  );
  const [legalState, setLegalState] = useState<Record<string, LegalRow>>(
    Object.fromEntries(legalPages.map((l) => [l.slug, l])),
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  async function saveSection(key: string) {
    const item = secState[key];
    if (!item) return;
    setSavingKey(key);
    setFeedback(null);
    const res = await saveContentSectionAction(item);
    setSavingKey(null);
    setFeedback(res.ok ? res.message || "Saved." : res.error);
    router.refresh();
  }

  async function saveLegal(slug: string) {
    const item = legalState[slug];
    if (!item) return;
    setSavingKey(slug);
    setFeedback(null);
    const res = await saveLegalPageAction(item);
    setSavingKey(null);
    setFeedback(res.ok ? res.message || "Saved." : res.error);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-accent">
          {feedback}
        </div>
      )}

      <div className="space-y-5">
        <h2 className="font-display text-2xl font-bold uppercase">
          Website Content Sections
        </h2>
        {sections.map((s) => {
          const cur = secState[s.sectionKey]!;
          return (
            <Card key={s.sectionKey} className="border-border-strong">
              <CardHeader>
                <CardTitle className="text-xl uppercase">
                  Section: {s.sectionKey}
                </CardTitle>
                <CardDescription>
                  Changes publish immediately to the public website.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Headline / Title</Label>
                    <Input
                      value={cur.title}
                      onChange={(e) =>
                        setSecState((prev) => ({
                          ...prev,
                          [s.sectionKey]: { ...cur, title: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Subtitle</Label>
                    <Input
                      value={cur.subtitle}
                      onChange={(e) =>
                        setSecState((prev) => ({
                          ...prev,
                          [s.sectionKey]: { ...cur, subtitle: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Body Copy</Label>
                  <Textarea
                    value={cur.body}
                    onChange={(e) =>
                      setSecState((prev) => ({
                        ...prev,
                        [s.sectionKey]: { ...cur, body: e.target.value },
                      }))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <Label>Metadata JSON (CTAs, facilities list, pillars)</Label>
                  <Textarea
                    className="font-mono text-xs"
                    value={cur.metadataJson}
                    onChange={(e) =>
                      setSecState((prev) => ({
                        ...prev,
                        [s.sectionKey]: {
                          ...cur,
                          metadataJson: e.target.value,
                        },
                      }))
                    }
                  />
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={savingKey === s.sectionKey}
                  onClick={() => saveSection(s.sectionKey)}
                >
                  <Save className="h-3.5 w-3.5" /> Save {s.sectionKey}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="space-y-5">
        <h2 className="font-display text-2xl font-bold uppercase">
          Legal &amp; Policy Pages
        </h2>
        {legalPages.map((l) => {
          const cur = legalState[l.slug]!;
          return (
            <Card key={l.slug} className="border-border-strong">
              <CardHeader>
                <CardTitle className="text-xl">/legal/{l.slug}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <Label>Page Title</Label>
                  <Input
                    value={cur.title}
                    onChange={(e) =>
                      setLegalState((prev) => ({
                        ...prev,
                        [l.slug]: { ...cur, title: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Content</Label>
                  <Textarea
                    className="min-h-40"
                    value={cur.contentMarkdown}
                    onChange={(e) =>
                      setLegalState((prev) => ({
                        ...prev,
                        [l.slug]: { ...cur, contentMarkdown: e.target.value },
                      }))
                    }
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={savingKey === l.slug}
                  onClick={() => saveLegal(l.slug)}
                >
                  <Save className="h-3.5 w-3.5" /> Save {l.slug}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
