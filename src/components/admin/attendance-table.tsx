"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  MessageCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  attendanceLabels,
  type AttendanceRow,
  type AttendanceStatus,
} from "@/lib/attendance";
import { formatPhoneIntl, waLink } from "@/lib/format";
import { cn } from "@/lib/utils";

type SortKey = "father" | "children" | "classes" | "status" | "phone";

const tone: Record<AttendanceStatus, "green" | "amber" | "stone"> = {
  hadir: "green",
  tidak: "amber",
  belum: "stone",
};

const statusOrder: Record<AttendanceStatus, number> = {
  hadir: 0,
  tidak: 1,
  belum: 2,
};

function SortHeader({
  column,
  active,
  ascending,
  onSort,
  children,
}: {
  column: SortKey;
  active: SortKey;
  ascending: boolean;
  onSort: (column: SortKey) => void;
  children: React.ReactNode;
}) {
  const isActive = column === active;
  return (
    <th className="px-4 py-3 font-semibold">
      <button
        type="button"
        onClick={() => onSort(column)}
        className="inline-flex items-center gap-1 hover:text-emerald-700"
      >
        {children}
        {isActive ? (
          ascending ? (
            <ArrowUp className="h-3 w-3 text-emerald-700" />
          ) : (
            <ArrowDown className="h-3 w-3 text-emerald-700" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 text-stone-300" />
        )}
      </button>
    </th>
  );
}

export function AttendanceTable({ rows }: { rows: AttendanceRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("status");
  const [ascending, setAscending] = useState(true);

  const sorted = useMemo(() => {
    const factor = ascending ? 1 : -1;
    return [...rows].sort((a, b) => {
      if (sortKey === "father") {
        return a.fatherName.localeCompare(b.fatherName) * factor;
      }
      if (sortKey === "children") {
        return a.children.join(", ").localeCompare(b.children.join(", ")) * factor;
      }
      if (sortKey === "classes") {
        return a.classes.join(", ").localeCompare(b.classes.join(", ")) * factor;
      }
      if (sortKey === "phone") {
        return (a.phone ?? "").localeCompare(b.phone ?? "") * factor;
      }
      return (
        (statusOrder[a.status] - statusOrder[b.status]) * factor ||
        a.fatherName.localeCompare(b.fatherName)
      );
    });
  }, [rows, sortKey, ascending]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setAscending((value) => !value);
      return;
    }
    setSortKey(key);
    setAscending(true);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/70 px-4 py-2.5 text-[11px] text-stone-500">
        <span>{rows.length} ayah · klik judul kolom untuk mengurutkan</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/70 text-left text-[11px] uppercase tracking-wide text-stone-500">
              <SortHeader column="father" active={sortKey} ascending={ascending} onSort={toggleSort}>
                Nama ayah
              </SortHeader>
              <SortHeader column="children" active={sortKey} ascending={ascending} onSort={toggleSort}>
                Anak
              </SortHeader>
              <SortHeader column="classes" active={sortKey} ascending={ascending} onSort={toggleSort}>
                Kelas
              </SortHeader>
              <SortHeader column="status" active={sortKey} ascending={ascending} onSort={toggleSort}>
                Status
              </SortHeader>
              <SortHeader column="phone" active={sortKey} ascending={ascending} onSort={toggleSort}>
                WhatsApp
              </SortHeader>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {sorted.map((row) => (
              <tr key={row.fatherName} className="bg-white hover:bg-stone-50/60">
                <td className="px-4 py-3 text-xs font-bold text-stone-800">
                  {row.familyId ? (
                    <Link
                      href={`/admin/ots/${row.familyId}`}
                      className="hover:text-emerald-700 hover:underline"
                    >
                      {row.fatherName}
                    </Link>
                  ) : (
                    row.fatherName
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">
                  {row.children.join(", ")}
                </td>
                <td className="px-4 py-3 text-xs text-stone-500">
                  {row.classes.join(", ")}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={tone[row.status]}>{attendanceLabels[row.status]}</Badge>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-stone-500">
                  {row.phone ? (
                    <a
                      href={waLink(row.phone, `Assalamu'alaikum ${row.fatherName}, ...`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "inline-flex items-center gap-1 font-sans font-bold text-emerald-700 hover:underline",
                      )}
                    >
                      <MessageCircle className="h-3 w-3" /> {formatPhoneIntl(row.phone)}
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-stone-500">
                  Data santri belum tersedia.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
