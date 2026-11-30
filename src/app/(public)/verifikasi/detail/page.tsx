import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { getUserSession } from "@/lib/session";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail keikutsertaan kelas",
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function ContributionBadge({ contributed }: { contributed: boolean }) {
  return contributed ? (
    <Badge tone="green" className="text-[10px]">
      <BadgeCheck className="h-3 w-3" /> Sudah
    </Badge>
  ) : (
    <Badge tone="amber" className="text-[10px]">
      <Clock className="h-3 w-3" /> Belum
    </Badge>
  );
}

function AttendanceBadge({
  attendance,
}: {
  attendance: "hadir" | "tidak" | "belum";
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

export default async function ClassDetailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const classId = first(params.kelas) ?? null;
  const next = `/verifikasi/detail?kelas=${classId ?? ""}`;
  const session = await getUserSession();

  if (!session) redirect(`/masuk?next=${encodeURIComponent(next)}`);

  const store = getStore();
  const family = await store.getFamilyByPhone(session.phone).catch(() => null);
  const role = family?.account_type;

  if (role !== "ots" && role !== "alumni_join") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader
          eyebrow="Detail kelas"
          title="Akses hanya untuk OTS"
          description="Halaman ini khusus untuk OTS Aktif dan OTS Alumni yang sudah masuk."
        />
        <Card className="flex flex-col items-start gap-4 p-6">
          <span className="rounded-xl bg-amber-50 p-3 text-amber-700 ring-1 ring-amber-100">
            <LockKeyhole className="h-6 w-6" />
          </span>
          <p className="text-sm leading-relaxed text-stone-600">
            Masuk dengan nomor WhatsApp ayah terdaftar dan Kode Keamanan yang
            berlaku, lalu buka tautan ini kembali.
          </p>
          <Link href="/verifikasi" className={buttonClasses("primary", "sm")}>
            Kembali ke rekap
          </Link>
        </Card>
      </div>
    );
  }

  const data = await store.getClassDetail(classId);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <Link
          href={`/verifikasi?kelas=${classId ?? ""}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke verifikasi
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" /> OTS terverifikasi
        </span>
      </div>

      <PageHeader
        eyebrow="Detail keikutsertaan"
        title={data.className ?? "Kelas tidak ditemukan"}
        description="Daftar ayah dan anak di kelas ini beserta status kontribusi dan kehadiran. Nama hanya ditampilkan sebagai nama depan dengan inisial belakang."
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <Users className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs text-stone-500">Jumlah ayah</p>
            <p className="text-lg font-extrabold text-emerald-950">{data.rows.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <BadgeCheck className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs text-stone-500">Sudah berkontribusi</p>
            <p className="text-lg font-extrabold text-emerald-950">
              {data.rows.filter((row) => row.contributed).length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <EyeOff className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs text-stone-500">Belum berkontribusi</p>
            <p className="text-lg font-extrabold text-emerald-950">
              {data.rows.filter((row) => !row.contributed).length}
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/80 text-left text-[11px] uppercase tracking-wide text-stone-500">
                <th className="px-5 py-3 font-semibold">Ayah</th>
                <th className="px-5 py-3 font-semibold">Anak</th>
                <th className="px-5 py-3 text-center font-semibold">Kontribusi</th>
                <th className="px-5 py-3 text-center font-semibold">Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.rows.map((row, index) => (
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
              {data.rows.length === 0 && (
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
          {data.rows.map((row, index) => (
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
          {data.rows.length === 0 && (
            <p className="p-6 text-center text-sm text-stone-400">
              Belum ada data ayah untuk kelas ini.
            </p>
          )}
        </div>
      </Card>

      <p className="mt-4 text-[11px] leading-relaxed text-stone-400">
        Data ditampilkan terbatas untuk menjaga privasi. Tidak ada nomor
        WhatsApp, nominal, maupun nomor invoice yang ditampilkan di halaman ini.
      </p>
    </div>
  );
}
