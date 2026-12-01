import type { Metadata } from "next";
import {
  ArrowUpRight,
  HandHeart,
  Info,
  Receipt,
  UserCheck,
  UserRoundPlus,
  Users,
  UserX,
} from "lucide-react";
import Link from "next/link";
import { ShareClassButton } from "@/components/public/share-class-button";
import { ViewDetailButton } from "@/components/public/view-detail-button";
import { ParticipationBar } from "@/components/site/participation-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import { safePublicStats, safeSettings, safeShareAttendance } from "@/lib/safe";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rekapitulasi Data Per Kelas",
  description:
    "Perbandingan keikutsertaan dan Ta'awun antar kelas Maqom Kuttab Al Fatih Lampung.",
};

const emptyFathers = {
  total: 0,
  registered: 0,
  notRegistered: 0,
  hadir: 0,
  tidak: 0,
  belumMemilih: 0,
  hadirPercent: 0,
};

export default async function RekapPage() {
  const settings = await safeSettings();
  const stats = await safePublicStats(settings.target_amount);
  const shareAttendance = await safeShareAttendance();
  const classes = await getStore().listClasses(true).catch(() => []);

  const rows = classes.map((cls) => {
    const found = stats.perClass.find((item) => item.classId === cls.id);
    return {
      classId: cls.id,
      className: cls.name,
      total: found?.total ?? 0,
      count: found?.count ?? 0,
      eligibleFathers: found?.eligibleFathers ?? 0,
      participatingFathers: found?.participatingFathers ?? 0,
      participationPercent: found?.participationPercent ?? 0,
      fathers: found?.fathers ?? emptyFathers,
    };
  });

  const ots = stats.ots;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6 flex items-center gap-2">
        <Badge tone="green">
          <Receipt className="h-3.5 w-3.5" /> Rekapitulasi
        </Badge>
        <span className="text-xs font-semibold text-stone-400">
          {settings.site_name}
        </span>
      </div>

      <h1 className="text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
        Data keikutsertaan per kelas
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-500">
        Bandingkan partisipasi ayah dan perolehan Ta&apos;awun antar kelas. Data
        ringkas bisa dilihat semua orang; rincian nama keluarga hanya bisa
        dibuka oleh OTS yang sudah masuk, tanpa menampilkan nominal per keluarga.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <Users className="h-5 w-5 text-emerald-700" />
          <p className="mt-2 text-xs text-stone-500">Total ayah OTS</p>
          <p className="text-xl font-extrabold text-emerald-950">{ots.total}</p>
        </Card>
        <Card className="p-4">
          <UserCheck className="h-5 w-5 text-emerald-700" />
          <p className="mt-2 text-xs text-stone-500">Ikut Maqom</p>
          <p className="text-xl font-extrabold text-emerald-950">{ots.hadir}</p>
        </Card>
        <Card className="p-4">
          <UserRoundPlus className="h-5 w-5 text-emerald-700" />
          <p className="mt-2 text-xs text-stone-500">Belum mendaftar</p>
          <p className="text-xl font-extrabold text-emerald-950">
            {ots.belumDaftar}
          </p>
        </Card>
        <Card className="p-4">
          <HandHeart className="h-5 w-5 text-emerald-700" />
          <p className="mt-2 text-xs text-stone-500">Sudah berta&apos;awun</p>
          <p className="text-xl font-extrabold text-emerald-950">
            {ots.bertaawun}
          </p>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-stone-100 bg-emerald-50/60 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
                <UserX className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-stone-900">
                  Partisipasi ayah per kelas
                </h2>
                <p className="text-xs text-stone-500">
                  Ayah yang sudah berta&apos;awun dibagi total ayah di kelas itu.
                </p>
              </div>
            </div>
            <Link
              href="/verifikasi"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              Lihat verifikasi <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-white text-left text-[11px] uppercase tracking-wide text-stone-500">
                <th className="px-5 py-3 font-semibold">Kelas</th>
                <th className="px-5 py-3 text-center font-semibold">Kontribusi</th>
                <th className="px-5 py-3 text-center font-semibold">
                  Partisipasi ayah
                </th>
                <th className="px-5 py-3 text-right font-semibold">
                  Total Ta&apos;awun
                </th>
                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map((row) => (
                <tr key={row.classId} className="bg-white/70 hover:bg-stone-50/60">
                  <td className="px-5 py-3.5 font-semibold text-stone-800">
                    {row.className}
                  </td>
                  <td className="px-5 py-3.5 text-center text-stone-500">
                    {row.count}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="font-bold text-emerald-900">
                      {row.participationPercent}%
                    </span>
                    <span className="mt-0.5 block text-[10px] text-stone-400">
                      {row.participatingFathers}/{row.eligibleFathers} ayah
                    </span>
                    <ParticipationBar
                      percent={row.participationPercent}
                      className="max-w-[180px]"
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-emerald-900">
                    {formatRupiah(row.total)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <ShareClassButton
                        classId={row.classId}
                        className={row.className}
                        total={row.total}
                        count={row.count}
                        eligibleFathers={row.eligibleFathers}
                        participatingFathers={row.participatingFathers}
                        participationPercent={row.participationPercent}
                        fathers={row.fathers}
                        attendance={shareAttendance.classes.find(
                          (item) => item.classId === row.classId,
                        )}
                        compact
                      />
                      <ViewDetailButton classId={row.classId} />
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-stone-400">
                    Belum ada kelas aktif.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-stone-100 sm:hidden">
          {rows.map((row) => (
            <div key={row.classId} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-stone-800">{row.className}</p>
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    {row.count} kontribusi · {row.participatingFathers}/
                    {row.eligibleFathers} ayah
                  </p>
                </div>
                <p className="shrink-0 font-bold text-emerald-900">
                  {formatRupiah(row.total)}
                </p>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-900">
                  {row.participationPercent}%
                </span>
                <ParticipationBar
                  percent={row.participationPercent}
                  className="mt-0 flex-1"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <ShareClassButton
                  classId={row.classId}
                  className={row.className}
                  total={row.total}
                  count={row.count}
                  eligibleFathers={row.eligibleFathers}
                  participatingFathers={row.participatingFathers}
                  participationPercent={row.participationPercent}
                  fathers={row.fathers}
                  attendance={shareAttendance.classes.find(
                    (item) => item.classId === row.classId,
                  )}
                  compact
                />
                <ViewDetailButton classId={row.classId} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-stone-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Data detail hanya menampilkan status pendaftaran, keikutsertaan, dan
        kontribusi—bukan nominal per keluarga. Ini sengaja dijaga agar rekap
        tetap transparan tanpa menampilkan siapa menyumbang berapa.
      </p>
    </div>
  );
}
