import { describe, expect, it } from "vitest";
import { buildOtsSummary } from "@/lib/attendance";
import type { Family, StudentDirectoryEntry } from "@/lib/types";

function entry(father: string, child: string): StudentDirectoryEntry {
  return {
    id: `${father}-${child}`,
    nis: `${father}-${child}`,
    name: child,
    class_name: "1A",
    level: null,
    sub_class: null,
    gender: null,
    father_name: father,
    mother_name: null,
  };
}

function family(
  id: string,
  parentName: string,
  accountType: Family["account_type"],
): Family {
  return {
    id,
    parent_name: parentName,
    account_type: accountType,
  } as Family;
}

describe("ringkasan OTS publik", () => {
  it("menghitung ayah unik dari daftar santri", () => {
    const entries = [
      entry("Ahmad", "Ani"),
      entry("Ahmad", "Budi"),
      entry("Budi", "Sari"),
      entry("Joko", "Rani"),
    ];
    const families = [
      family("f1", "Ahmad", "ots"),
      family("f2", "Budi", "alumni"),
    ];
    const summary = buildOtsSummary(entries, families, ["f1"]);

    expect(summary).toMatchObject({
      total: 3,
      terdaftar: 2,
      hadir: 1,
      tidak: 1,
      belumDaftar: 1,
      bertaawun: 1,
    });
    expect(summary.participants?.map((p) => p.name).sort()).toEqual([
      "Ahmad",
      "Budi",
      "Joko",
    ]);
  });

  it("menghitung alumni yang ikut Maqom sebagai hadir", () => {
    const entries = [entry("Ahmad", "Ani"), entry("Joko", "Rani")];
    const families = [family("f1", "Ahmad", "alumni_join")];
    const summary = buildOtsSummary(entries, families, ["f1"]);

    expect(summary.hadir).toBe(1);
    expect(summary.bertaawun).toBe(1);
    expect(summary.belumDaftar).toBe(1);
  });

  it("menerapkan penanda admin untuk ayah yang belum punya akun", () => {
    const entries = [entry("Adi Pangestu", "Ani"), entry("Joko", "Rani")];
    const summary = buildOtsSummary(entries, [], [], [
      {
        id: "o1",
        father_key: "adi pangestu",
        display_name: "Adi Pangestu",
        account_type: "ots",
        source: "admin",
        created_at: "2026-12-01T00:00:00.000Z",
        updated_at: "2026-12-01T00:00:00.000Z",
      },
    ]);

    expect(summary.total).toBe(2);
    expect(summary.hadir).toBe(1);
    expect(summary.terdaftar).toBe(0);
    expect(summary.belumDaftar).toBe(1);
  });
});
