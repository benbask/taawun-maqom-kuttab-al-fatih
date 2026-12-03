import { formatDateTime, formatRupiah } from "@/lib/format";
import type { OtsSummary } from "@/lib/types";

export const DEFAULT_WHATSAPP_TEMPLATE = `📢 *INFO TERKINI MAQOM 2026*
_Kuttab Al Fatih Lampung PA_

Alhamdulillah, Ta'awun terkumpul:
💰 *{total}* *({percent}% dari target)*

📋 *Data Partisipasi OTS ({otsTotal} Keluarga):*
- ✅ Ikut Maqom: *{hadir} keluarga*
- ❌ Tidak ikut: *{tidak} keluarga*
- ⏳ Belum daftar: *{belumDaftar} keluarga*
- 🤝 Sudah berta'awun: *{bertaawun} dari {otsTotal} keluarga*

👉 *Klik di sini:*
{url}
🔑 Masukkan kode keamanan: *{code}*

Mari daftar dan ikut bertaawun. Yang sudah bertaawun bisa menambah taawunnya loh. 😊`;

export const WHATSAPP_PLACEHOLDERS = [
  "{total}",
  "{percent}",
  "{otsTotal}",
  "{hadir}",
  "{tidak}",
  "{belumDaftar}",
  "{bertaawun}",
  "{url}",
  "{code}",
] as const;

/** Teks siap pakai untuk tombol bagikan ke WhatsApp. */
export function buildWhatsAppShareMessage({
  total,
  percent,
  ots,
  url,
  template,
}: {
  total: number;
  percent: number;
  ots: OtsSummary;
  url: string;
  template?: string | null;
}) {
  const source = template?.trim() ? template : DEFAULT_WHATSAPP_TEMPLATE;
  const values: Record<string, string> = {
    total: formatRupiah(total),
    percent: String(percent),
    otsTotal: String(ots.total),
    hadir: String(ots.hadir),
    tidak: String(ots.tidak),
    belumDaftar: String(ots.belumDaftar),
    bertaawun: String(ots.bertaawun),
    url,
    code: "Bismillah",
  };

  return source.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** Penanda status pada daftar kehadiran share kelas. */
type AttendanceChild = {
  name: string;
  status: "hadir" | "tidak" | "belum";
  registered?: boolean;
  bertaawun?: boolean;
};

const CLASS_ATTENDANCE_LEGEND = [
  "*Keterangan:*",
  "✅ Sudah berta'awun & ikut",
  "🤝 Sudah berta'awun, tidak ikut",
  "⏳ Belum daftar & belum berta'awun",
  "⏰ Sudah daftar, menunggu bukti transfer",
].join("\n");

function attendanceMarker(child: AttendanceChild) {
  if (child.bertaawun) return child.status === "tidak" ? "🤝" : "✅";
  return child.registered ? "⏰" : "⏳";
}

/** Pesan khusus untuk mengajak ayah di satu kelas. */
export function buildClassShareMessage({
  className,
  total,
  count,
  eligibleFathers,
  participatingFathers,
  participationPercent,
  fathers,
  attendance,
  url,
}: {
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
    children: AttendanceChild[];
    updatedAt: string;
  };
  url: string;
}) {
  const attendanceLine = fathers
    ? `🏃 Akan hadir: *${fathers.hadirPercent}%* (${fathers.hadir}/${fathers.total} ayah) · ` +
      `sudah mendaftar *${fathers.registered}*, belum *${fathers.notRegistered}*\n`
    : "";
  const attendanceList = attendance?.children.length
    ? `\n📋 *Daftar kehadiran (dari data website)*\n` +
      `${CLASS_ATTENDANCE_LEGEND}\n\n` +
      attendance.children
        .map(
          (child, index) =>
            `${index + 1} - ${child.name} ${attendanceMarker(child)}`,
        )
        .join("\n") +
      `\n\n_data diperbarui ${formatDateTime(attendance.updatedAt)}_`
    : "";
  return (
    `📢 *KEIKUTSERTAAAN KELAS ${className.toUpperCase()}*\n` +
    `_Kuttab Al Fatih Lampung PA_\n\n` +
    `Alhamdulillah, Ta'awun kelas ini sudah mencapai *${formatRupiah(total)}* ` +
    `dari *${count} kontribusi*.\n` +
    `👥 Partisipasi ayah: *${participatingFathers}/${eligibleFathers}* ` +
    `*(${participationPercent}%)*\n` +
    attendanceLine +
    attendanceList +
    `\n\n` +
    `👉 *Lihat rekap kelas:*\n${url}\n` +
    `🔑 Masukkan kode keamanan: *Bismillah*\n\n` +
    `Yuk, gerakkan kelas kita agar semua ayah ikut berta'awun. 😊`
  );
}
