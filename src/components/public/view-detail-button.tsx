import Link from "next/link";
import { Eye } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export function ViewDetailButton({
  classId,
  variant = "outline",
}: {
  classId: string;
  variant?: "outline" | "gold" | "secondary";
}) {
  return (
    <Link
      href={`/verifikasi/detail?kelas=${classId}`}
      title="Lihat detail keikutsertaan (perlu masuk)"
      className={buttonClasses(variant, "sm", "no-print")}
    >
      <Eye className="h-3.5 w-3.5" /> Lihat detail
    </Link>
  );
}
