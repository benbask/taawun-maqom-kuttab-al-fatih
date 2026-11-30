import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ClassDetailTable } from "@/components/public/class-detail-table";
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
        <ClassDetailTable rows={data.rows} />
      </Card>

      <p className="mt-4 text-[11px] leading-relaxed text-stone-400">
        Data ditampilkan terbatas untuk menjaga privasi. Tidak ada nomor
        WhatsApp, nominal, maupun nomor invoice yang ditampilkan di halaman ini.
      </p>
    </div>
  );
}
