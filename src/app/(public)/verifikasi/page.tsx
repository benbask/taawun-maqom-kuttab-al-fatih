import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  GraduationCap,
  Info,
  MessageCircle,
  Receipt,
  ShieldCheck,
  Target,
  Users,
  Wallet,
} from "lucide-react";
import { ClassSelect } from "@/components/public/class-select";
import { ShareClassButton } from "@/components/public/share-class-button";
import { ViewDetailButton } from "@/components/public/view-detail-button";
import { ParticipationBar } from "@/components/site/participation-bar";
import { ScrollToVerification } from "@/components/public/scroll-to-verification";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PrintButton } from "@/components/site/print-button";
import { TopContributorsCard } from "@/components/site/top-contributors";
import {
  formatDateTime,
  formatRupiah,
  maskName,
  maskPhone,
  waLink,
} from "@/lib/format";
import { safePublicStats, safeSettings, safeShareAttendance } from "@/lib/safe";
import { shareCardVersion } from "@/lib/share-card";
import { getStore } from "@/lib/store";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const classId = first(params.kelas);
  const settings = await safeSettings();
  const stats = await safePublicStats(settings.target_amount);
  const classRow = classId
    ? stats.perClass.find((row) => row.classId === classId)
    : undefined;
  const image = `/api/share-card?v=${shareCardVersion(stats)}${
    classRow ? `&kelas=${classRow.classId}` : ""
  }`;
  const title = classRow
    ? `Rekap ${classRow.className} — Verifikasi Ta'awun`
    : "Verifikasi Ta'awun Publik";

  return {
    title,
    description:
      "Rekap pembayaran Ta'awun Maqom Kuttab Al Fatih Lampung yang bukti transfernya sudah diunggah, lengkap dengan status verifikasi, nama tersamarkan, dan waktu unggah bukti.",
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: "Rekap keikutsertaan dan Ta'awun kelas ini.",
      siteName: settings.site_name,
      type: "website",
      locale: "id_ID",
      images: [{ url: image, width: 400, height: 400, alt: "Kartu rekap kelas" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      images: [image],
    },
  };
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "verified") {
    return (
      <Badge tone="green" className="text-[10px]">
        <BadgeCheck className="h-3 w-3" /> Terverifikasi
      </Badge>
    );
  }
  return (
    <Badge tone="amber" className="text-[10px]">
      <Clock className="h-3 w-3" /> Menunggu verifikasi
    </Badge>
  );
}

export default async function VerificationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selected = first(params.kelas) ?? null;
  const settings = await safeSettings();
  const store = getStore();

  let data;
  try {
    data = await store.getVerificationData(selected);
  } catch (error) {
    console.error("[verifikasi] gagal memuat data:", error);
    data = {
      classes: [],
      selectedClassId: null,
      selectedClassName: null,
      rows: [],
      classTotal: 0,
      classCount: 0,
      fathers: {
        total: 0,
        registered: 0,
        notRegistered: 0,
        hadir: 0,
        tidak: 0,
        belumMemilih: 0,
        hadirPercent: 0,
      },
    };
  }

  const stats = await safePublicStats(settings.target_amount);
  const percent = stats.target > 0 ? Math.round((stats.total / stats.target) * 100) : 0;
  const shareAttendance = await safeShareAttendance();
  const verifiedCount = data.rows.filter((row) => row.status === "verified").length;
  const selectedStats = stats.perClass.find((row) => row.classId === data.selectedClassId);
  const waitingCount = data.rows.length - verifiedCount;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke beranda
        </Link>
        <PrintButton />
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="green">
              <ShieldCheck className="h-3.5 w-3.5" /> Halaman publik
            </Badge>
            <span className="text-xs font-semibold text-stone-400">
              {settings.site_name}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
            Rekap &amp; Verifikasi Ta&apos;awun
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-500">
            Ringkasan dana Ta&apos;awun, rekap per kelas, dan rincian pembayaran
            yang bukti transfernya sudah diunggah. Nama dan nomor WhatsApp
            ditampilkan tersamarkan untuk menjaga privasi.
          </p>
        </div>
        <div className="w-full rounded-2xl border border-emerald-900/10 bg-emerald-950 px-5 py-4 text-emerald-50 shadow-sm sm:w-64">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300/80">
            Kelas terpilih
          </p>
          <ClassSelect classes={data.classes} selectedId={data.selectedClassId} />
          <p className="mt-2 text-2xl font-extrabold">{formatRupiah(data.classTotal)}</p>
          <p className="text-xs text-emerald-100/60">
            {data.classCount} pembayaran tercatat
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-extrabold text-emerald-950">
          Ringkasan keseluruhan
        </h2>
        <span className="text-[11px] text-stone-400">
          {stats.lastUpdated
            ? `Diperbarui ${formatDateTime(stats.lastUpdated)}`
            : "Belum ada pembayaran terverifikasi"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
              <Wallet className="h-3.5 w-3.5" />
            </span>
            Total terkumpul
          </div>
          <p className="mt-2 text-lg font-extrabold tabular-nums text-emerald-950 sm:text-xl">
            {formatRupiah(stats.total)}
          </p>
          <p className="text-[11px] text-stone-400">Termasuk menunggu verifikasi</p>
        </div>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <span className="rounded-lg bg-amber-100 p-1.5 text-amber-700">
              <Target className="h-3.5 w-3.5" />
            </span>
            Target Ta&apos;awun
          </div>
          <p className="mt-2 text-lg font-extrabold tabular-nums text-emerald-950 sm:text-xl">
            {formatRupiah(stats.target)}
          </p>
          <p className="text-[11px] text-stone-400">{percent}% tercapai</p>
        </div>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <span className="rounded-lg bg-sky-100 p-1.5 text-sky-700">
              <Users className="h-3.5 w-3.5" />
            </span>
            Kontribusi
          </div>
          <p className="mt-2 text-lg font-extrabold tabular-nums text-emerald-950 sm:text-xl">
            {stats.donorCount} keluarga
          </p>
          <p className="text-[11px] text-stone-400">Ayah / donatur umum</p>
        </div>
        <div className="rounded-2xl border border-stone-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <span className="rounded-lg bg-violet-100 p-1.5 text-violet-700">
              <GraduationCap className="h-3.5 w-3.5" />
            </span>
            Data anak
          </div>
          <p className="mt-2 text-lg font-extrabold tabular-nums text-emerald-950 sm:text-xl">
            {stats.studentCount} anak
          </p>
          <p className="text-[11px] text-stone-400">Untuk rekap per kelas</p>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-stone-400">
        Total di atas termasuk kode unik audit: {formatRupiah(stats.uniqueCodeTotal)}.
      </p>

      <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs text-stone-600">
        <span className="font-extrabold text-emerald-900">Partisipasi OTS </span>
        <span>({stats.ots.terdaftar}/{stats.ots.total} keluarga terdaftar): </span>
        <span className="font-semibold text-emerald-800">{stats.ots.hadir} ikut Maqom</span>
        <span> · {stats.ots.tidak} tidak ikut</span>
        <span> · {stats.ots.belumDaftar} belum mendaftar</span>
        <span> · {stats.ots.bertaawun} bertaawun</span>
      </div>

      {stats.perClass.length > 0 && (
        <Card className="mt-5 overflow-hidden">
          <div className="border-b border-stone-100 bg-stone-50/60 px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
                <Receipt className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Rekap per kelas</h2>
                <p className="text-xs text-stone-500">
                  Klik nama kelas untuk melihat rincian pembayaran.
                </p>
              </div>
            </div>
          </div>
          <>
            <div className="no-print divide-y divide-stone-100 sm:hidden">
              {stats.perClass.map((row) => (
                <div key={row.classId} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/verifikasi?kelas=${row.classId}`}
                        className="min-w-0 font-semibold text-stone-800 hover:text-emerald-700 hover:underline"
                      >
                        {row.className} <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <span className="mt-0.5 block text-[11px] font-normal text-stone-400">
                        {row.count} kontribusi
                      </span>
                      <span className="mt-0.5 block text-[11px] font-bold text-emerald-700">
                        {row.participationPercent}% · {row.participatingFathers}/
                        {row.eligibleFathers} ayah
                      </span>
                      <ParticipationBar percent={row.participationPercent} className="max-w-[180px]" />
                      {row.zeroCount > 0 && (
                        <span className="mt-0.5 block text-[10px] font-normal text-amber-700">
                          +{row.zeroCount} tanpa nominal (kelas kakak)
                        </span>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block font-bold text-emerald-900">
                        {formatRupiah(row.total)}
                      </span>
                      <ShareClassButton
                        classId={row.classId}
                        className={row.className}
                        total={row.total}
                        count={row.count}
                        eligibleFathers={row.eligibleFathers}
                        participatingFathers={row.participatingFathers}
                        participationPercent={row.participationPercent}
                        fathers={row.fathers}
                          attendance={shareAttendance.classes.find((item) => item.classId === row.classId)}
                        compact
                      />
                      <div className="mt-1 flex justify-end">
                        <ViewDetailButton classId={row.classId} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 bg-amber-50/50 px-5 py-3">
                <span className="text-xs font-semibold text-amber-900">
                  Umum / tidak terikat kelas
                  <span className="mt-0.5 block text-[11px] font-normal text-amber-800/70">
                    {stats.umumCount} kontribusi
                  </span>
                </span>
                <span className="shrink-0 font-bold text-amber-900">
                  {formatRupiah(stats.umumTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 bg-emerald-50/70 px-5 py-3">
                <span className="text-xs font-extrabold text-emerald-950">
                  Total kuttab
                  <span className="mt-0.5 block text-[11px] font-semibold text-emerald-900/70">
                    {stats.donorCount} keluarga
                  </span>
                </span>
                <span className="shrink-0 font-extrabold text-emerald-950">
                  {formatRupiah(stats.total)}
                </span>
              </div>
            </div>

            <div className="hidden overflow-x-auto print:block sm:block">
              <table aria-label="Rekap per kelas" className="w-full min-w-[660px] text-sm tabular-nums">
              <thead>
                <tr className="border-b border-stone-200 bg-white text-left text-[11px] uppercase tracking-wide text-stone-500">
                  <th scope="col" className="px-5 py-3 font-semibold">Kelas</th>
                  <th scope="col" className="px-5 py-3 text-center font-semibold">Kontribusi</th>
                  <th scope="col" className="px-5 py-3 text-center font-semibold">Partisipasi ayah</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Total Ta&apos;awun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.perClass.map((row) => (
                  <tr key={row.classId} className="bg-white/70 hover:bg-stone-50/60">
                    <td className="px-5 py-3.5 font-semibold text-stone-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/verifikasi?kelas=${row.classId}`}
                          className="inline-flex items-center gap-1 hover:text-emerald-700 hover:underline"
                        >
                          {row.className} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <ShareClassButton
                          classId={row.classId}
                          className={row.className}
                          total={row.total}
                          count={row.count}
                          eligibleFathers={row.eligibleFathers}
                          participatingFathers={row.participatingFathers}
                          participationPercent={row.participationPercent}
                          fathers={row.fathers}
                          attendance={shareAttendance.classes.find((item) => item.classId === row.classId)}
                          compact
                        />
                        <ViewDetailButton classId={row.classId} />
                      </div>
                      {row.zeroCount > 0 && (
                        <span className="mt-1 block text-[10px] font-normal text-amber-700">
                          +{row.zeroCount} tanpa nominal (kelas kakak)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center text-stone-500">{row.count}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="font-bold text-emerald-900">
                        {row.participationPercent}%
                      </span>
                      <span className="mt-0.5 block text-[10px] text-stone-400">
                        {row.participatingFathers}/{row.eligibleFathers} ayah
                      </span>
                      <ParticipationBar percent={row.participationPercent} className="max-w-[160px]" />
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-900">
                      {formatRupiah(row.total)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-amber-50/50">
                  <td className="px-5 py-3.5 font-semibold text-amber-900">
                    Umum / tidak terikat kelas
                  </td>
                  <td className="px-5 py-3.5 text-center text-amber-800/70">
                    {stats.umumCount}
                  </td>
                  <td className="px-5 py-3.5 text-center text-amber-800/70">—</td>
                  <td className="px-5 py-3.5 text-right font-bold text-amber-900">
                    {formatRupiah(stats.umumTotal)}
                  </td>
                </tr>
                <tr className="bg-emerald-50/70">
                  <td className="px-5 py-3.5 font-extrabold text-emerald-950">
                    Total kuttab
                  </td>
                  <td className="px-5 py-3.5 text-center font-bold text-emerald-900">
                    {stats.donorCount}
                  </td>
                  <td className="px-5 py-3.5 text-center text-stone-400">—</td>
                  <td className="px-5 py-3.5 text-right font-extrabold text-emerald-950">
                    {formatRupiah(stats.total)}
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </>
        </Card>
      )}

      <ScrollToVerification selectedClassId={selected} />

      <Card id="rincian-pembayaran" className="mt-5 overflow-hidden scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-stone-900">
                {data.selectedClassName ?? "Belum ada kelas"}
              </p>
              <p className="text-xs text-stone-500">
                Rincian pembayaran • {data.classCount} baris, termasuk menunggu verifikasi
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 no-print">
            <Badge tone="green" className="text-[10px]">
              <BadgeCheck className="h-3 w-3" /> {verifiedCount} terverifikasi
            </Badge>
            <Badge tone="amber" className="text-[10px]">
              <Clock className="h-3 w-3" /> {waitingCount} menunggu
            </Badge>
            {data.selectedClassId && selectedStats && (
              <>
                <ShareClassButton
                  classId={data.selectedClassId}
                  className={selectedStats.className}
                  total={selectedStats.total}
                  count={selectedStats.count}
                  eligibleFathers={selectedStats.eligibleFathers}
                  participatingFathers={selectedStats.participatingFathers}
                  participationPercent={selectedStats.participationPercent}
                  fathers={selectedStats.fathers}
                  attendance={shareAttendance.classes.find(
                    (item) => item.classId === data.selectedClassId,
                  )}
                  compact
                />
                <ViewDetailButton classId={data.selectedClassId} />
              </>
            )}
          </div>
        </div>

        <div className="no-print border-b border-stone-100 bg-emerald-50/60 px-5 py-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-extrabold text-emerald-950">Akan hadir</p>
            <p className="text-sm font-extrabold text-emerald-900">
              {data.fathers.hadirPercent}%
            </p>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600"
              style={{ width: `${Math.min(100, Math.max(0, data.fathers.hadirPercent))}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-emerald-900/80">
            {data.fathers.hadir} dari {data.fathers.total} ayah di kelas ini akan hadir ·{" "}
            <span className="font-bold">{data.fathers.registered} sudah mendaftar</span> ·{" "}
            <span className="font-bold">{data.fathers.notRegistered} belum mendaftar</span>
          </p>
        </div>

        {data.rows.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Receipt className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-2 text-sm font-semibold text-stone-600">
              Belum ada pembayaran dengan bukti transfer untuk kelas ini.
            </p>
            <p className="mt-1 text-xs text-stone-400">
              Pembayaran akan muncul otomatis setelah bukti diunggah.
            </p>
          </div>
        ) : (
          <>
            <div className="no-print divide-y divide-stone-100 sm:hidden">
              {data.rows.map((row) => (
                <div key={row.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-800">
                        {maskName(row.childName)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-stone-400">
                        {maskPhone(row.phone)}
                      </p>
                      {row.isSiblingClass && (
                        <p className="mt-1.5 w-fit rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          Sudah berta&apos;awun di kelas{" "}
                          {row.billedClassName ?? "adik"}
                          {row.billedChildName
                            ? ` (${maskName(row.billedChildName)})`
                            : ""}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={row.status} />
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div className="text-[11px] leading-relaxed text-stone-400">
                      <p>{formatDateTime(row.proofUploadedAt)}</p>
                      <p>
                        Kode unik{" "}
                        <span className="font-bold text-amber-700">
                          {row.uniqueCode}
                        </span>
                      </p>
                    </div>
                    <p className="text-base font-extrabold tabular-nums text-emerald-900">
                      {formatRupiah(row.amount)}
                    </p>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 bg-stone-50 px-4 py-3">
                <span className="text-[11px] font-semibold text-stone-500">
                  Total pokok kelas ini
                </span>
                <span className="font-extrabold tabular-nums text-emerald-900">
                  {formatRupiah(data.classTotal)}
                </span>
              </div>
            </div>

            <div className="hidden overflow-x-auto print:block sm:block">
              <table
                aria-label="Rincian pembayaran per kelas"
                className="w-full min-w-[720px] text-sm tabular-nums"
              >
                <thead>
                  <tr className="border-b border-stone-200 text-left text-[11px] uppercase tracking-wide text-stone-500">
                    <th scope="col" className="w-12 px-4 py-3 text-center font-semibold">No</th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Nama anak <span className="normal-case tracking-normal text-stone-400">(tersamarkan)</span>
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">WhatsApp</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Waktu unggah bukti</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 text-center font-semibold">Kode unik</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Nominal pokok</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.rows.map((row, index) => (
                    <tr key={row.id} className="bg-white hover:bg-stone-50/60">
                      <td className="px-4 py-3 text-center text-xs text-stone-400">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-800">
                        {maskName(row.childName)}
                        {row.isSiblingClass && (
                          <p className="mt-1 w-fit rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Sudah berta&apos;awun di kelas{" "}
                            {row.billedClassName ?? "adik"}
                            {row.billedChildName
                              ? ` (${maskName(row.billedChildName)})`
                              : ""}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-500">
                        {maskPhone(row.phone)}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {formatDateTime(row.proofUploadedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs font-bold text-amber-700">
                        {row.uniqueCode}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-900">
                        {formatRupiah(row.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-stone-200 bg-stone-50/80">
                    <td colSpan={6} className="px-4 py-3 text-right text-xs font-semibold text-stone-500">
                      Total pokok kelas ini (termasuk menunggu verifikasi)
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-emerald-900">
                      {formatRupiah(data.classTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </Card>

      <TopContributorsCard contributors={stats.topContributors} className="mt-5" />

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-900">
          <p className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="h-3.5 w-3.5" /> Muncul setelah bukti diunggah
          </p>
          <p className="mt-1 text-emerald-900/75">
            Baris tampil otomatis setelah wali mengunggah bukti transfer. Admin
            tetap memeriksa secara manual; status “Terverifikasi” atau “Menunggu
            verifikasi” ditampilkan pada tiap baris. Nama disamarkan menjadi
            inisial, nomor WhatsApp hanya empat digit terakhir. Kontribusi pada
            kelas kakak ikut dihitung dengan nominal 0 karena Ta&apos;awun
            dialokasikan ke kelas anak bungsu.
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4 text-xs leading-relaxed text-stone-600">
          <p className="flex items-center gap-1.5 font-bold text-stone-800">
            <Info className="h-3.5 w-3.5" /> Butuh bantuan?
          </p>
          <p className="mt-1">
            Jika pembayaran Anda belum muncul, hubungi admin dengan menyertakan
            nomor invoice dan bukti transfer.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {settings.contact_whatsapp && (
              <a
                href={waLink(
                  settings.contact_whatsapp,
                  "Assalamu'alaikum, saya ingin bertanya tentang rekap Ta'awun.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("secondary", "sm")}
              >
                <MessageCircle className="h-3.5 w-3.5" /> Hubungi admin via WhatsApp
              </a>
            )}
            <Link
              href="/"
              className={buttonClasses("ghost", "sm", "px-0 text-emerald-700")}
            >
              Kembali ke halaman utama
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
