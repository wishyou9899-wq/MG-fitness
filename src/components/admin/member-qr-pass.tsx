"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface MemberQrPassData {
  id: string;
  memberCode: string;
  qrToken: string;
  fullName: string;
  phone: string;
  planName?: string | null;
  endDate?: string | null;
  statusLabel?: string | null;
}

export function MemberQrPassModal({
  member,
  onClose,
}: {
  member: MemberQrPassData | null;
  onClose: () => void;
}) {
  const [qrResult, setQrResult] = useState<{
    token: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    if (!member) return;
    let active = true;
    const payload = JSON.stringify({
      qrToken: member.qrToken,
      memberCode: member.memberCode,
    });
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: {
        dark: "#041208",
        light: "#f2f7f3",
      },
    })
      .then((url) => {
        if (active) {
          setQrResult({ token: member.qrToken, url });
        }
      })
      .catch(() => {
        if (active) setQrResult(null);
      });
    return () => {
      active = false;
    };
  }, [member]);

  if (!member) return null;

  const dataUrl =
    qrResult?.token === member.qrToken ? qrResult.url : null;

  function handleDownload() {
    if (!dataUrl || !member) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${member.memberCode}-${member.fullName.replace(/\s+/g, "_")}-QR.png`;
    link.click();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`QR Entry Pass for ${member.fullName}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-md rounded-[var(--radius-xl)] border border-accent/50 bg-surface p-6 shadow-[0_0_40px_rgba(34,197,94,0.25)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Badge>MG Fitness Entry QR Pass</Badge>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase">
              {member.fullName}
            </h2>
            <p className="font-mono text-sm text-accent">{member.memberCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR pass"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border-strong hover:border-accent cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-5 flex flex-col items-center rounded-[var(--radius-lg)] border border-border-strong bg-canvas p-5">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dataUrl}
              alt={`Entry QR Code for ${member.fullName}`}
              className="h-56 w-56 rounded-[var(--radius-md)] bg-[#f2f7f3] p-2"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-xs text-muted-foreground">
              Generating QR...
            </div>
          )}
          <p className="mt-3 font-mono text-[11px] text-muted-foreground break-all text-center">
            Token: {member.qrToken}
          </p>
        </div>

        <div className="space-y-1 text-xs text-foreground-secondary">
          <p>
            <strong>Phone:</strong> {member.phone}
          </p>
          {member.planName && (
            <p>
              <strong>Plan:</strong> {member.planName}{" "}
              {member.statusLabel ? `(${member.statusLabel})` : ""}
            </p>
          )}
          {member.endDate && (
            <p>
              <strong>Valid Until:</strong> {member.endDate} (IST)
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button type="button" onClick={handleDownload}>
            <Download className="h-4 w-4" /> Download PNG
          </Button>
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print Pass
          </Button>
        </div>
      </div>
    </div>
  );
}
