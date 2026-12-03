import { describe, expect, it } from "vitest";
import { formatRupiah } from "@/lib/format";
import {
  buildClassShareMessage,
  buildWhatsAppShareMessage,
} from "@/lib/share-message";
import type { OtsSummary } from "@/lib/types";

const ots: OtsSummary = {
  total: 126,
  terdaftar: 22,
  hadir: 19,
  tidak: 3,
  belumDaftar: 104,
  bertaawun: 21,
};

describe("pesan bagikan WhatsApp", () => {
  it("memakai format yang ditentukan panitia", () => {
    const message = buildWhatsAppShareMessage({
      total: 4_035_508,
      percent: 30,
      ots,
      url: "https://maqom2026.vercel.app/?ref=share-taawun",
    });

    expect(message).toBe(
      `📢 *INFO TERKINI MAQOM 2026*\n` +
        `_Kuttab Al Fatih Lampung PA_\n\n` +
        `Alhamdulillah, Ta'awun terkumpul:\n` +
        `💰 *${formatRupiah(4_035_508)}* *(30% dari target)*\n\n` +
        `📋 *Data Partisipasi OTS (126 Keluarga):*\n` +
        `- ✅ Ikut Maqom: *19 keluarga*\n` +
        `- ❌ Tidak ikut: *3 keluarga*\n` +
        `- ⏳ Belum daftar: *104 keluarga*\n` +
        `- 🤝 Sudah berta'awun: *21 dari 126 keluarga*\n\n` +
        `👉 *Klik di sini:*\nhttps://maqom2026.vercel.app/?ref=share-taawun\n` +
        `🔑 Masukkan kode keamanan: *Bismillah*\n\n` +
        `Mari daftar dan ikut bertaawun. Yang sudah bertaawun bisa menambah taawunnya loh. 😊`,
    );
  });

  it("memakai template kustom dari panel admin", () => {
    const message = buildWhatsAppShareMessage({
      total: 4_035_508,
      percent: 30,
      ots,
      url: "https://maqom2026.vercel.app/?ref=share-taawun",
      template:
        "Rekap: {total} ({percent}%). Ikut {hadir}, belum {belumDaftar}. {url} Kode {code}",
    });

    expect(message).toBe(
      `Rekap: ${formatRupiah(4_035_508)} (30%). Ikut 19, belum 104. ` +
        `https://maqom2026.vercel.app/?ref=share-taawun Kode Bismillah`,
    );
  });

  it("memakai template bawaan bila kosong", () => {
    const message = buildWhatsAppShareMessage({
      total: 4_035_508,
      percent: 30,
      ots,
      url: "https://maqom2026.vercel.app/?ref=share-taawun",
      template: "   ",
    });

    expect(message).toContain("📢 *INFO TERKINI MAQOM 2026*");
    expect(message).toContain(formatRupiah(4_035_508));
  });

  it("menyiapkan pesan share per kelas", () => {
    const message = buildClassShareMessage({
      className: "Kuttab Awal 1 A",
      total: 1_500_000,
      count: 12,
      eligibleFathers: 20,
      participatingFathers: 12,
      participationPercent: 60,
      url: "https://maqom2026.vercel.app/verifikasi?kelas=kelas-1a",
    });

    expect(message).toContain("KELAS KUTTAB AWAL 1 A");
    expect(message).toContain("60%");
    expect(message).toContain("12/20");
    expect(message).toContain("https://maqom2026.vercel.app/verifikasi?kelas=kelas-1a");
  });

  it("menyertakan daftar kehadiran dan waktu pembaruan", () => {
    const message = buildClassShareMessage({
      className: "Kuttab Awal 1 A",
      total: 1_500_000,
      count: 12,
      eligibleFathers: 20,
      participatingFathers: 12,
      participationPercent: 60,
      attendance: {
        children: [
          { name: "Alya Fuadah", status: "hadir", registered: true, bertaawun: true },
          { name: "Budi Santoso", status: "tidak", registered: true, bertaawun: true },
          { name: "Sari", status: "belum", registered: false, bertaawun: false },
          { name: "Umar", status: "hadir", registered: true, bertaawun: false },
        ],
        updatedAt: "2026-11-30T02:15:00.000Z",
      },
      url: "https://maqom2026.vercel.app/verifikasi?kelas=kelas-1a",
    });

    expect(message).toContain("Daftar kehadiran (dari data website)");
    expect(message).toContain("*Keterangan:*");
    expect(message).toContain("✅ Sudah berta'awun & ikut");
    expect(message).toContain("🤝 Sudah berta'awun, tidak ikut");
    expect(message).toContain("⏳ Belum daftar & belum berta'awun");
    expect(message).toContain("⏰ Sudah daftar, menunggu bukti transfer");
    expect(message).toContain("1 - Alya Fuadah ✅");
    expect(message).toContain("2 - Budi Santoso 🤝");
    expect(message).toContain("3 - Sari ⏳");
    expect(message).toContain("4 - Umar ⏰");
    expect(message).toMatch(/_data diperbarui .+_/);
  });
});
