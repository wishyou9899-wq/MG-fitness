"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  ScanLine,
  XCircle,
} from "lucide-react";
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

interface AttendanceEntry {
  id: string;
  memberCodeSnapshot: string | null;
  memberNameSnapshot: string | null;
  status: "allowed" | "denied";
  reason: string;
  checkedInAt: string;
}

interface ScanVerificationResult {
  allowed: boolean;
  reason: string;
  daysLeft?: number;
  member?: {
    memberCode: string;
    fullName: string;
    phone: string;
  } | null;
  membership?: {
    endDate: string;
    effectiveStatus: string;
  } | null;
  log?: AttendanceEntry;
}

export function QrCheckInStation({
  initialLogs,
}: {
  initialLogs: AttendanceEntry[];
}) {
  const [manualCode, setManualCode] = useState("");
  const [logs, setLogs] = useState<AttendanceEntry[]>(initialLogs);
  const [lastResult, setLastResult] = useState<ScanVerificationResult | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScannedRef = useRef<{ value: string; at: number }>({
    value: "",
    at: 0,
  });

  const submitCode = useCallback(async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (!trimmed) return;
    setChecking(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = (await res.json()) as ScanVerificationResult & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Check-in failed.");
      } else {
        setLastResult(data);
        if (data.log) {
          setLogs((prev) => [data.log!, ...prev].slice(0, 50));
        }
        setManualCode("");
      }
    } catch {
      setError("Network error while verifying QR pass.");
    } finally {
      setChecking(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!cameraActive) return;
    let cancelled = false;
    let rafId = 0;

    async function start() {
      setCameraError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const tick = () => {
          if (cancelled) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imageData = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height,
              );
              const decoded = jsQR(
                imageData.data,
                imageData.width,
                imageData.height,
              );
              if (decoded?.data) {
                const now = Date.now();
                if (
                  decoded.data !== lastScannedRef.current.value ||
                  now - lastScannedRef.current.at > 4000
                ) {
                  lastScannedRef.current = { value: decoded.data, at: now };
                  void submitCode(decoded.data);
                }
              }
            }
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setCameraError(
          "Camera permission denied or no camera detected. Use the manual/USB scanner box below.",
        );
        setCameraActive(false);
      }
    }

    void start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [cameraActive, stopCamera, submitCode]);

  function onManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitCode(manualCode);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-border-strong lg:col-span-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-accent" /> Entry Scanner
            </CardTitle>
            <CardDescription>
              Scan a member&apos;s QR pass with a camera, USB barcode scanner,
              or enter their member code (e.g. MGF-000001).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Camera QR Scanner
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant={cameraActive ? "destructive" : "outline"}
                  onClick={() =>
                    cameraActive ? stopCamera() : setCameraActive(true)
                  }
                >
                  {cameraActive ? (
                    <>
                      <CameraOff className="h-4 w-4" /> Stop Camera
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4" /> Start Camera
                    </>
                  )}
                </Button>
              </div>

              {cameraError && (
                <p className="text-xs text-warning">{cameraError}</p>
              )}

              {cameraActive && (
                <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-accent/50 bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="aspect-video w-full object-cover"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              )}
            </div>

            <form onSubmit={onManualSubmit} className="space-y-3">
              <Label htmlFor="qr-manual-input">
                USB Scanner / Member Code / QR Token
              </Label>
              <div className="flex gap-2">
                <Input
                  id="qr-manual-input"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Scan QR or type MGF-000001"
                  autoFocus
                />
                <Button type="submit" disabled={checking}>
                  <ScanLine className="h-4 w-4" /> Verify
                </Button>
              </div>
              {error && <p className="text-xs text-danger">{error}</p>}
            </form>
          </CardContent>
        </Card>

        <Card className="border-border-strong lg:col-span-6">
          <CardHeader>
            <CardTitle>Verification Status</CardTitle>
            <CardDescription>
              Real-time IST membership validation against database records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!lastResult ? (
              <div className="flex min-h-48 flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border-strong p-6 text-center text-sm text-muted-foreground">
                <ScanLine className="mb-2 h-8 w-8 text-accent/70" />
                Ready for entry check-in. Scan a pass or type a member code.
              </div>
            ) : lastResult.allowed ? (
              <div className="rounded-[var(--radius-lg)] border border-accent bg-accent/15 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-9 w-9 text-accent shrink-0" />
                  <div>
                    <Badge variant="success">ACCESS GRANTED</Badge>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-foreground">
                      {lastResult.member?.fullName}
                    </h3>
                    <p className="font-mono text-xs text-accent">
                      {lastResult.member?.memberCode}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-medium text-foreground">
                  {lastResult.reason}
                </p>
                {lastResult.membership && (
                  <p className="text-xs text-foreground-secondary">
                    Valid until: {lastResult.membership.endDate} (IST)
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-[var(--radius-lg)] border border-danger bg-danger/15 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <XCircle className="h-9 w-9 text-danger shrink-0" />
                  <div>
                    <Badge variant="destructive">ACCESS DENIED</Badge>
                    <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-foreground">
                      {lastResult.member?.fullName || "Unrecognized Pass"}
                    </h3>
                    {lastResult.member && (
                      <p className="font-mono text-xs text-muted-foreground">
                        {lastResult.member.memberCode} &middot;{" "}
                        {lastResult.member.phone}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-sm font-medium text-danger">
                  {lastResult.reason}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle>Recent Entry Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No check-ins recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Time (UTC/ISO)</th>
                    <th className="py-2 pr-4">Code</th>
                    <th className="py-2 pr-4">Member</th>
                    <th className="py-2 pr-4">Result</th>
                    <th className="py-2">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs text-muted-foreground">
                        {entry.checkedInAt.slice(0, 19).replace("T", " ")}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs">
                        {entry.memberCodeSnapshot || "—"}
                      </td>
                      <td className="py-2.5 pr-4 font-medium">
                        {entry.memberNameSnapshot || "Unknown"}
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge
                          variant={
                            entry.status === "allowed"
                              ? "success"
                              : "destructive"
                          }
                        >
                          {entry.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-xs text-foreground-secondary">
                        {entry.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
