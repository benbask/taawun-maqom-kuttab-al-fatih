import type { Metadata } from "next";
import Link from "next/link";
import { Download, UserCheck, UserX, Users } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { AttendanceTable } from "@/components/admin/attendance-table";
import { buildAttendance } from "@/lib/attendance";
import { getStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Daftar Hadir Ayah",
  robots: { index: false, follow: false },
};

export default async function AdminAttendancePage() {
  const store = getStore();
  const [entries, families, overrides] = await Promise.all([
    store.listStudentDirectory().catch(() => []),
    store.listAllFamilies().catch(() => []),
    store.listAttendanceOverrides().catch(() => []),
  ]);
  const rows = buildAttendance(entries, families, overrides);
  const hadir = rows.filter((row) => row.status === "hadir").length;
  const tidak = rows.filter((row) => row.status === "tidak").length;
  const belum = rows.filter((row) => row.status === "belum").length;

  return (
    <div>
      <PageHeader
        eyebrow="Maqom"
        title="Daftar hadir ayah"
        description="Status diambil dari pilihan user saat mendaftar: ikut Maqom atau hanya Ta'awun. Satu ayah = satu peserta."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/api/admin/attendance/export?format=xlsx"
              className={buttonClasses("primary", "sm")}
            >
              <Download className="h-3.5 w-3.5" /> Ekspor XLSX
            </Link>
            <Link
              href="/api/admin/attendance/export?format=csv"
              className={buttonClasses("outline", "sm")}
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </Link>
          </div>
        }
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Stat icon={UserCheck} label="Hadir / ikut Maqom" value={hadir} tone="emerald" />
        <Stat icon={UserX} label="Tidak hadir" value={tidak} tone="amber" />
        <Stat icon={Users} label="Belum memilih" value={belum} tone="stone" />
      </div>

      <Card className="mt-5 overflow-hidden">
        <AttendanceTable rows={rows} />
      </Card>

      <p className="mt-4 text-[11px] leading-relaxed text-stone-500">
        Status “Hadir” berasal dari pilihan {" "}
        <strong>Insyaallah saya ikut Maqom</strong> (OTS Aktif/Alumni). Status “Tidak
        hadir” berasal dari pilihan <strong>Tidak ikut, hanya Ta&apos;awun</strong>.
      </p>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  tone: "emerald" | "amber" | "stone";
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    stone: "bg-stone-100 text-stone-600",
  } as const;
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={cn("rounded-xl p-2.5", colors[tone])}>
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs text-stone-500">{label}</p>
        <p className="text-xl font-extrabold text-emerald-950">{value} ayah</p>
      </div>
    </Card>
  );
}
