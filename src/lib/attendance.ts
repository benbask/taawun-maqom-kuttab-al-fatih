import type {
  ClassAttendanceSummary,
  Family,
  OtsSummary,
  StudentDirectoryEntry,
} from "@/lib/types";

export type AttendanceStatus = "hadir" | "tidak" | "belum";

export interface AttendanceRow {
  fatherName: string;
  children: string[];
  classes: string[];
  status: AttendanceStatus;
  familyId: string | null;
  phone: string | null;
  updatedAt: string | null;
}

export const attendanceLabels: Record<AttendanceStatus, string> = {
  hadir: "Hadir",
  tidak: "Tidak hadir",
  belum: "Belum pilih",
};

export function normalizeFather(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function attendanceStatus(role: Family["account_type"]): AttendanceStatus {
  if (role === "ots" || role === "alumni_join") return "hadir";
  if (role === "outsider" || role === "alumni") return "tidak";
  return "belum";
}

export function buildAttendance(
  entries: StudentDirectoryEntry[],
  families: Family[],
): AttendanceRow[] {
  const byFather = new Map<
    string,
    { fatherName: string; children: string[]; classes: Set<string> }
  >();

  for (const entry of entries) {
    const key = normalizeFather(entry.father_name);
    if (!key) continue;
    const group =
      byFather.get(key) ??
      { fatherName: entry.father_name.trim(), children: [], classes: new Set<string>() };
    group.children.push(entry.name.trim());
    if (entry.class_name) group.classes.add(entry.class_name.trim());
    byFather.set(key, group);
  }

  const familyByFather = new Map<string, Family>();
  for (const family of families) {
    const key = normalizeFather(family.parent_name);
    if (key && !familyByFather.has(key)) familyByFather.set(key, family);
  }

  return Array.from(byFather.entries())
    .map(([key, group]) => {
      const family = familyByFather.get(key) ?? null;
      return {
        fatherName: group.fatherName,
        children: group.children.sort((a, b) => a.localeCompare(b)),
        classes: Array.from(group.classes).sort((a, b) => a.localeCompare(b)),
        status: family ? attendanceStatus(family.account_type) : ("belum" as AttendanceStatus),
        familyId: family?.id ?? null,
        phone: family?.phone ?? null,
        updatedAt: family?.updated_at ?? null,
      };
    })
    .sort((a, b) => a.fatherName.localeCompare(b.fatherName));
}

/**
 * Ringkasan calon peserta Maqom dari satu kelas. Satu ayah unik di daftar
 * santri dihitung sebagai satu keluarga.
 */
export function buildClassAttendance(
  entries: StudentDirectoryEntry[],
  families: Family[],
  className: string,
): ClassAttendanceSummary {
  const wanted = className.trim().toLowerCase();
  const fathers = new Set<string>();
  for (const entry of entries) {
    if (entry.class_name?.trim().toLowerCase() !== wanted) continue;
    const key = normalizeFather(entry.father_name);
    if (key) fathers.add(key);
  }

  const familyByFather = new Map<string, Family>();
  for (const family of families) {
    const key = normalizeFather(family.parent_name);
    if (key && !familyByFather.has(key)) familyByFather.set(key, family);
  }

  let registered = 0;
  let hadir = 0;
  let tidak = 0;
  let belumMemilih = 0;
  for (const father of fathers) {
    const family = familyByFather.get(father);
    if (!family) continue;
    registered += 1;
    const status = attendanceStatus(family.account_type);
    if (status === "hadir") hadir += 1;
    else if (status === "tidak") tidak += 1;
    else belumMemilih += 1;
  }

  return {
    total: fathers.size,
    registered,
    notRegistered: fathers.size - registered,
    hadir,
    tidak,
    belumMemilih,
    hadirPercent: fathers.size > 0 ? Math.round((hadir / fathers.size) * 100) : 0,
  };
}

/**
 * Ringkasan keikutsertaan OTS untuk rekap publik. Satu ayah unik dalam
 * daftar santri dihitung sebagai satu keluarga OTS.
 */
export function buildOtsSummary(
  entries: StudentDirectoryEntry[],
  families: Family[],
  donorFamilyIds: Iterable<string>,
): OtsSummary {
  const rows = buildAttendance(entries, families);
  const donors = new Set(donorFamilyIds);

  return {
    total: rows.length,
    terdaftar: rows.filter((row) => Boolean(row.familyId)).length,
    hadir: rows.filter((row) => row.status === "hadir").length,
    tidak: rows.filter((row) => row.status === "tidak").length,
    belumDaftar: rows.filter((row) => row.status === "belum").length,
    bertaawun: rows.filter(
      (row) => Boolean(row.familyId) && donors.has(row.familyId as string),
    ).length,
  };
}
