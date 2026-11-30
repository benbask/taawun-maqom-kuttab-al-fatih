import { describe, expect, it } from "vitest";
import { displayChildName, displayFatherName } from "@/lib/name-display";

describe("format nama detail kelas", () => {
  it("nama ayah memakai inisial belakang", () => {
    expect(displayFatherName("BENY BASKORO JATISARI")).toBe("Beny J.");
    expect(displayFatherName("Surandi")).toBe("Surandi");
  });

  it("nama ayah yang depannya inisial dibuka satu kata lagi", () => {
    expect(displayFatherName("M Dana Amiru Assidiq")).toBe("M Dana A.");
    expect(displayFatherName("M. Arfan Wijaya")).toBe("M. Arfan W.");
  });

  it("nama anak ditampilkan lengkap", () => {
    expect(displayChildName("HARA AUFA MAHDIYAH")).toBe("HARA AUFA MAHDIYAH");
  });
});
