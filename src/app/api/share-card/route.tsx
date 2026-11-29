import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { formatRupiah } from "@/lib/format";
import { safePublicStats, safeSettings } from "@/lib/safe";

const WIDTH = 400;
const HEIGHT = 400;

function MiniStat({
  value,
  label,
}: {
  value: number | string;
  label: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flex: 1,
        flexDirection: "column",
        padding: "6px 8px",
        borderRadius: 10,
        backgroundColor: "rgba(255,255,255,0.10)",
      }}
    >
      <div style={{ display: "flex", fontSize: 16, fontWeight: 800, color: "#ffffff" }}>
        {value}
      </div>
      <div style={{ display: "flex", fontSize: 9, color: "#a7f3d0" }}>{label}</div>
    </div>
  );
}

export async function GET(request: NextRequest) {
  const classId = request.nextUrl.searchParams.get("kelas");
  const settings = await safeSettings();
  const stats = await safePublicStats(settings.target_amount);
  const classRow = classId
    ? stats.perClass.find((item) => item.classId === classId)
    : undefined;
  const percent =
    settings.target_amount > 0
      ? Math.round((stats.total / settings.target_amount) * 100)
      : 0;
  const barWidth = Math.max(2, Math.min(100, percent));

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#064e3b",
          color: "#ffffff",
          padding: 18,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -70,
            top: -70,
            width: 190,
            height: 190,
            borderRadius: 95,
            backgroundColor: "rgba(251,191,36,0.12)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: "#fbbf24",
              color: "#064e3b",
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            T
          </div>
          <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ display: "flex", fontSize: 15, fontWeight: 800, color: "#fde68a" }}>
              {classRow ? `REKAP ${classRow.className.toUpperCase()}` : "TA'AWUN 2026"}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 10,
                color: "#a7f3d0",
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              Kuttab Al Fatih Lampung PA
            </div>
          </div>
        </div>

        {classRow ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 13, color: "#d1fae5" }}>
              Alhamdulillah, terkumpul
            </div>
            <div style={{ display: "flex", marginTop: 2, fontSize: 42, fontWeight: 900 }}>
              {formatRupiah(classRow.total)}
            </div>
            <div style={{ display: "flex", marginTop: 2, fontSize: 12, color: "#a7f3d0" }}>
              {`${classRow.count} kontribusi · ${classRow.participationPercent}% berta'awun (${classRow.participatingFathers}/${classRow.eligibleFathers} ayah)`}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 10,
                width: "100%",
                height: 9,
                borderRadius: 5,
                backgroundColor: "rgba(255,255,255,0.18)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: `${Math.max(2, Math.min(100, classRow.participationPercent))}%`,
                  height: "100%",
                  backgroundColor: "#fbbf24",
                }}
              />
            </div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 18, fontWeight: 800, color: "#fde68a" }}>
              {`Akan hadir ${classRow.fathers.hadirPercent}%`}
            </div>
            <div style={{ display: "flex", marginTop: 3, fontSize: 12, color: "#d1fae5" }}>
              {`${classRow.fathers.hadir}/${classRow.fathers.total} ayah · daftar ${classRow.fathers.registered} · belum ${classRow.fathers.notRegistered}`}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 13, color: "#d1fae5" }}>
              Alhamdulillah, terkumpul
            </div>
            <div style={{ display: "flex", marginTop: 2, fontSize: 44, fontWeight: 900 }}>
              {formatRupiah(stats.total)}
            </div>
            <div style={{ display: "flex", marginTop: 2, fontSize: 12, color: "#a7f3d0" }}>
              {`${percent}% dari target ${formatRupiah(settings.target_amount)}`}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 10,
                width: "100%",
                height: 9,
                borderRadius: 5,
                backgroundColor: "rgba(255,255,255,0.18)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: `${barWidth}%`,
                  height: "100%",
                  backgroundColor: "#fbbf24",
                }}
              />
            </div>
            <div style={{ display: "flex", marginTop: 9, fontSize: 12, color: "#d1fae5" }}>
              {`Partisipasi OTS · ${stats.ots.terdaftar}/${stats.ots.total} keluarga terdaftar`}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
              <MiniStat value={stats.ots.hadir} label="Ikut" />
              <MiniStat value={stats.ots.tidak} label="Tidak" />
              <MiniStat value={stats.ots.belumDaftar} label="Belum" />
              <MiniStat value={stats.ots.bertaawun} label="Ta'awun" />
            </div>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              display: "flex",
              padding: "8px 14px",
              borderRadius: 12,
              backgroundColor: "#ffffff",
              color: "#065f46",
              fontSize: 13,
              fontWeight: 800,
            }}
          >
            {classRow ? "Lihat rekap kelas  →" : "Tambah Ta'awun  →"}
          </div>
          <div style={{ display: "flex", fontSize: 10, color: "#a7f3d0" }}>
            {"Daftar Maqom & Ta'awun"}
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
