"use client";

import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { buildClassShareMessage } from "@/lib/share-message";
import { cn } from "@/lib/utils";

export function ShareClassButton({
  classId,
  className,
  total,
  count,
  eligibleFathers,
  participatingFathers,
  participationPercent,
  fathers,
  attendance,
  compact = false,
}: {
  classId: string;
  className: string;
  total: number;
  count: number;
  eligibleFathers: number;
  participatingFathers: number;
  participationPercent: number;
  fathers?: {
    total: number;
    hadir: number;
    registered: number;
    notRegistered: number;
    hadirPercent: number;
  };
  attendance?: {
    children: Array<{ name: string; status: "hadir" | "tidak" | "belum" }>;
    updatedAt: string;
  };
  compact?: boolean;
}) {
  function share() {
    const url = `${window.location.origin}/verifikasi?kelas=${classId}`;
    const text = buildClassShareMessage({
      className,
      total,
      count,
      eligibleFathers,
      participatingFathers,
      participationPercent,
      fathers,
      attendance,
      url,
    });
    const popup = window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    if (!popup) {
      toast.error("Browser memblokir jendela baru. Izinkan pop-up lalu coba lagi.");
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      title={`Bagikan rekap kelas ${className} ke WhatsApp`}
      aria-label={`Bagikan rekap kelas ${className} ke WhatsApp`}
      className={cn(
        "no-print inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100",
        compact && "px-2 py-1",
      )}
    >
      <MessageCircle className="h-3.5 w-3.5" />
      {compact ? "Share" : "Share ke WA"}
    </button>
  );
}
