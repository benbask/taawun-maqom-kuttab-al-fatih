"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ClassDetailRow } from "@/lib/types";

type SortKey = "father" | "children" | "contributed" | "attendance";

const attendanceOrder: Record<ClassDetailRow["attendance"], number> = {
  hadir: 0,
  tidak: 1,
  belum: 2,
};

function ContributionBadge({ contributed }: { contributed: boolean }) {
  return contributed ? (
    <Badge tone="green" className="text-[10px]">
      Sudah
    </Badge>
  ) : (
    <Badge tone="amber" className="text-[10px]">
      Belum
    </Badge>
  );
}

function AttendanceBadge({
  attendance,
}: {
  attendance: ClassDetailRow["attendance"];
}) {
  if (attendance === "hadir") {
    return (
      <Badge tone="green" className="text-[10px]">
        Ikut Maqom
      </Badge>
    );
  }
  if (attendance === "tidak") {
    return (
      <Badge tone="red" className="text-[10px]">
        Tidak ikut
      </Badge>
    );
  }
  return (
    <Badge tone="amber" className="text-[10px]">
      Belum isi
    </Badge>
  );
}

function SortIcon({
  column,
  active,
  ascending,
}: {
  column: SortKey;
  active: SortKey;
  ascending: boolean;
}) {
  if (column !== active) {
    return <ArrowUpDown className="h-3 w-3 text-stone-300" />;
  }
  return ascending ? (
    <ArrowUp className="h-3 w-3 text-emerald-700" />
  ) : (
    <ArrowDown className="h-3 w-3 text-emerald-700" />
  );
}

export function ClassDetailTable({ rows }: { rows: ClassDetailRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("father");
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
      if (sortKey === "contributed") {
        return (Number(a.contributed) - Number(b.contributed)) * factor;
      }
      return (
        (attendanceOrder[a.attendance] - attendanceOrder[b.attendance]) * factor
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
      <div className="no-print flex flex-wrap items-center gap-2 border-b border-stone-100 bg-stone-50/60 px-5 py-3">
        <span className="text-[11px] font-semibold text-stone-500">Urutkan:</span>
        <select
          aria-label="Urutkan data"
          value={sortKey}
          onChange={(event) => {
            setSortKey(event.target.value as SortKey);
            setAscending(true);
          }}
          className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-700 outline-none focus:border-emerald-700"
        >
          <option value="father">Nama ayah</option>
          <option value="children">Nama anak</option>
          <option value="contributed">Status kontribusi</option>
          <option value="attendance">Status kehadiran</option>
        </select>
        <button
          type="button"
          onClick={() => setAscending((value) => !value)}
          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
        >
          {ascending ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          {ascending ? "A–Z / awal" : "Z–A / akhir"}
        </button>
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-white text-left text-[11px] uppercase tracking-wide text-stone-500">
              <th className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("father")}
                  className="inline-flex items-center gap-1 font-semibold hover:text-emerald-700"
                >
                  Ayah <SortIcon column="father" active={sortKey} ascending={ascending} />
                </button>
              </th>
              <th className="px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort("children")}
                  className="inline-flex items-center gap-1 font-semibold hover:text-emerald-700"
                >
                  Anak <SortIcon column="children" active={sortKey} ascending={ascending} />
                </button>
              </th>
              <th className="px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => toggleSort("contributed")}
                  className="inline-flex items-center gap-1 font-semibold hover:text-emerald-700"
                >
                  Kontribusi <SortIcon column="contributed" active={sortKey} ascending={ascending} />
                </button>
              </th>
              <th className="px-5 py-3 text-center">
                <button
                  type="button"
                  onClick={() => toggleSort("attendance")}
                  className="inline-flex items-center gap-1 font-semibold hover:text-emerald-700"
                >
                  Kehadiran <SortIcon column="attendance" active={sortKey} ascending={ascending} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {sorted.map((row, index) => (
              <tr key={`${row.fatherName}-${index}`} className="bg-white/70">
                <td className="px-5 py-3 font-semibold text-stone-800">
                  {row.fatherName}
                </td>
                <td className="px-5 py-3 text-stone-600">
                  {row.children.join(", ") || "-"}
                </td>
                <td className="px-5 py-3 text-center">
                  <ContributionBadge contributed={row.contributed} />
                </td>
                <td className="px-5 py-3 text-center">
                  <AttendanceBadge attendance={row.attendance} />
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-sm text-stone-400">
                  Belum ada data ayah untuk kelas ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-stone-100 sm:hidden">
        {sorted.map((row, index) => (
          <div key={`${row.fatherName}-${index}`} className="p-4">
            <p className="font-semibold text-stone-800">{row.fatherName}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {row.children.join(", ") || "-"}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <ContributionBadge contributed={row.contributed} />
              <AttendanceBadge attendance={row.attendance} />
            </div>
          </div>
        ))}
        {sorted.length === 0 && (
          <p className="p-6 text-center text-sm text-stone-400">
            Belum ada data ayah untuk kelas ini.
          </p>
        )}
      </div>
    </div>
  );
}
