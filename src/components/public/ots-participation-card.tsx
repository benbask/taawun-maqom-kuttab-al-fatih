"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  HandHeart,
  UserCheck,
  UserRoundPlus,
  Users,
  UserX,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import type { OtsParticipant, OtsSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

type CategoryKey = "all" | "terdaftar" | "hadir" | "tidak" | "belum" | "bertaawun";

interface Category {
  key: CategoryKey;
  label: string;
  icon?: LucideIcon;
  match: (p: OtsParticipant) => boolean;
}

const CATEGORIES: Category[] = [
  { key: "all", label: "Semua partisipan", icon: Users, match: () => true },
  {
    key: "terdaftar",
    label: "Keluarga OTS terdaftar",
    icon: UserCheck,
    match: (p) => p.terdaftar,
  },
  { key: "hadir", label: "Ikut Maqom", icon: UserCheck, match: (p) => p.status === "hadir" },
  { key: "tidak", label: "Tidak ikut", icon: UserX, match: (p) => p.status === "tidak" },
  {
    key: "belum",
    label: "Belum mendaftar",
    icon: UserRoundPlus,
    match: (p) => p.status === "belum",
  },
  { key: "bertaawun", label: "Bertaawun", icon: HandHeart, match: (p) => p.bertaawun },
];

const TILES: Array<{ key: CategoryKey; label: string; value: keyof OtsSummary; icon: LucideIcon }> = [
  { key: "hadir", label: "Ikut Maqom", value: "hadir", icon: UserCheck },
  { key: "tidak", label: "Tidak ikut", value: "tidak", icon: UserX },
  { key: "belum", label: "Belum mendaftar", value: "belumDaftar", icon: UserRoundPlus },
  { key: "bertaawun", label: "Bertaawun", value: "bertaawun", icon: HandHeart },
];

const triggerBase =
  "cursor-pointer rounded-lg text-left transition duration-150 ease-out hover:bg-emerald-100/70 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700";

export function OtsParticipationCard({
  ots,
  locked = false,
}: {
  ots: OtsSummary;
  /** Nama partisipan hanya tersedia setelah pengunjung masuk ke akun. */
  locked?: boolean;
}) {
  const [open, setOpen] = useState<CategoryKey | null>(null);
  const participants = useMemo(() => ots.participants ?? [], [ots.participants]);

  const active = CATEGORIES.find((c) => c.key === open) ?? null;
  const names = useMemo(() => {
    if (!active) return [];
    return participants
      .filter(active.match)
      .map((p) => p.name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "id"));
  }, [active, participants]);

  function toggle(key: CategoryKey) {
    setOpen((current) => (current === key ? null : key));
  }

  return (
    <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <button
          type="button"
          onClick={() => toggle("all")}
          aria-expanded={open === "all"}
          className={cn(
            triggerBase,
            "-mx-1 px-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-emerald-900",
          )}
        >
          Partisipasi OTS
          <ChevronDown
            className={cn(
              "ml-0.5 inline h-3 w-3 transition-transform",
              open === "all" && "rotate-180",
            )}
          />
        </button>
        <button
          type="button"
          onClick={() => toggle("terdaftar")}
          aria-expanded={open === "terdaftar"}
          className={cn(triggerBase, "-mx-1 px-1 text-[11px] text-emerald-800")}
        >
          {ots.terdaftar} dari {ots.total} keluarga OTS terdaftar
          <ChevronDown
            className={cn(
              "ml-0.5 inline h-3 w-3 transition-transform",
              open === "terdaftar" && "rotate-180",
            )}
          />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TILES.map((item) => {
          const Icon = item.icon;
          const isOpen = open === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              aria-expanded={isOpen}
              className={cn(
                triggerBase,
                "flex flex-col items-center justify-center gap-0.5 rounded-lg bg-white/80 p-2 text-center ring-1 ring-emerald-100",
                isOpen && "bg-emerald-100 ring-emerald-300",
              )}
            >
              <Icon className="mx-auto h-3.5 w-3.5 text-emerald-700" />
              <span className="mt-1 text-base font-extrabold text-emerald-950">
                {ots[item.value] as number}
              </span>
              <span className="text-[10px] leading-tight text-stone-500">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-white/90 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-emerald-950">
              Nama partisipan · {active.label}
            </p>
            {!locked && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                {names.length}
              </span>
            )}
          </div>
          {locked ? (
            <div className="mt-2">
              <p className="text-xs leading-relaxed text-stone-500">
                Daftar nama partisipan hanya bisa dilihat setelah masuk ke akun.
              </p>
              <Link
                href="/masuk?next=/"
                className={buttonClasses("primary", "sm", "mt-3 w-full")}
              >
                Masuk untuk melihat nama
              </Link>
            </div>
          ) : names.length > 0 ? (
            <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto">
              {names.map((name, index) => (
                <li
                  key={`${name}-${index}`}
                  className="flex items-center gap-2 rounded-md px-1.5 py-1 text-sm text-stone-800 hover:bg-emerald-50"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-stone-500">Belum ada peserta pada kategori ini.</p>
          )}
        </div>
      )}

      <p className="mt-2 text-[10px] leading-tight text-stone-400">
        {locked
          ? "Masuk ke akun untuk melihat nama partisipan."
          : "Klik informasi untuk melihat nama partisipan."}
      </p>
    </div>
  );
}
