"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BadgeCheck,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  MessageCircle,
  Receipt,
  ScanLine,
  Search,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { buttonClasses } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  formatDateTime,
  formatPhoneIntl,
  formatRupiah,
  invoiceStatusLabel,
  invoiceStatusTone,
  waLink,
} from "@/lib/format";
import type { InvoiceWithDetails } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "created" | "invoice" | "family" | "status" | "proof" | "total";

const statusOrder: Record<string, number> = {
  pending: 0,
  waiting_verification: 1,
  verified: 2,
  rejected: 3,
  expired: 4,
  cancelled: 5,
};

function SortHeader({
  column,
  active,
  ascending,
  onSort,
  children,
  align = "left",
}: {
  column: SortKey;
  active: SortKey;
  ascending: boolean;
  onSort: (column: SortKey) => void;
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  const isActive = column === active;
  return (
    <th
      className={cn("px-4 py-3 font-semibold", align === "right" && "text-right")}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-emerald-700",
          align === "right" && "justify-end",
        )}
      >
        {children}
        {isActive ? (
          ascending ? (
            <ArrowUp className="h-3 w-3 text-emerald-700" />
          ) : (
            <ArrowDown className="h-3 w-3 text-emerald-700" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 text-stone-300" />
        )}
      </button>
    </th>
  );
}

export function VerificationTable({
  invoices,
}: {
  invoices: InvoiceWithDetails[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<InvoiceWithDetails | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [sortKey, setSortKey] = useState<SortKey>("created");
  const [ascending, setAscending] = useState(false);
  const [query, setQuery] = useState("");

  const filteredInvoices = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return invoices;
    return invoices.filter((invoice) => {
      const haystack = [
        invoice.invoice_no,
        invoice.family.parent_name,
        invoice.family.phone,
        invoiceStatusLabel(invoice.status),
        invoice.auto_verify_status ?? "",
        formatRupiah(invoice.total_amount),
        String(invoice.total_amount),
        String(invoice.unique_code),
        ...invoice.items.flatMap((item) => [
          item.student?.name ?? "",
          item.description ?? "",
        ]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [invoices, query]);

  const sortedInvoices = useMemo(() => {
    const factor = ascending ? 1 : -1;
    return [...filteredInvoices].sort((a, b) => {
      switch (sortKey) {
        case "invoice":
          return a.invoice_no.localeCompare(b.invoice_no) * factor;
        case "family":
          return a.family.parent_name.localeCompare(b.family.parent_name) * factor;
        case "status":
          return (
            (statusOrder[a.status] - statusOrder[b.status]) * factor
          );
        case "proof":
          return (
            (a.proof_uploaded_at ?? "").localeCompare(b.proof_uploaded_at ?? "") *
            factor
          );
        case "total":
          return (a.total_amount - b.total_amount) * factor;
        default:
          return a.created_at.localeCompare(b.created_at) * factor;
      }
    });
  }, [filteredInvoices, sortKey, ascending]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setAscending((value) => !value);
      return;
    }
    setSortKey(key);
    setAscending(true);
  }

  function exportCsv() {
    const header = [
      "No Invoice",
      "Tanggal dibuat",
      "Ayah",
      "WhatsApp",
      "Santri",
      "Status",
      "Hasil OCR",
      "Bukti transfer",
      "Waktu bukti",
      "Kode unik",
      "Nominal pokok",
      "Total transfer",
    ];
    const rows = sortedInvoices.map((invoice) => [
      invoice.invoice_no,
      formatDateTime(invoice.created_at),
      invoice.family.parent_name,
      formatPhoneIntl(invoice.family.phone),
      invoice.items
        .map((item) => item.student?.name ?? item.description ?? "-")
        .join("; "),
      invoiceStatusLabel(invoice.status),
      invoice.auto_verify_status === "matched"
        ? "OCR cocok"
        : invoice.auto_verify_status === "needs_review"
          ? "Perlu cek nominal"
          : invoice.auto_verify_status === "skipped"
            ? "OCR dilewati"
            : "",
      invoice.proof_url ? "Ada" : "Belum ada",
      formatDateTime(invoice.proof_uploaded_at),
      String(invoice.unique_code),
      String(invoice.base_amount),
      String(invoice.total_amount),
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `verifikasi-taawun-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`${rows.length} baris diekspor ke CSV.`);
  }

  function remind(invoice: InvoiceWithDetails) {
    const invoiceUrl = `${window.location.origin}/invoice/${invoice.id}`;
    const text =
      `Assalamu'alaikum Ayah ${invoice.family.parent_name},` +
      `\n\nKami mengingatkan bahwa Ta'awun Maqom dengan invoice ` +
      `${invoice.invoice_no} (${formatRupiah(invoice.total_amount)}, kode unik ` +
      `${invoice.unique_code}) belum menerima bukti transfer.` +
      `\n\nSilakan buka ${invoiceUrl} lalu unggah bukti transfer agar dapat ` +
      `diverifikasi dan masuk rekap Ta'awun. Terima kasih, Jazakumullahu khairan.`;
    window.open(
      waLink(invoice.family.phone, text),
      "_blank",
      "noopener,noreferrer",
    );
    toast.success("Pesan pengingat disiapkan di WhatsApp.");
  }

  async function checkAuto(invoice: InvoiceWithDetails) {
    setChecking(invoice.id);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60_000);
    try {
      const response = await fetch(
        `/api/admin/invoices/${invoice.id}/auto-verify`,
        { method: "POST", signal: controller.signal },
      );
      let data: {
        ok?: boolean;
        error?: string;
        status?: string;
        verified?: boolean;
      };
      try {
        data = (await response.json()) as typeof data;
      } catch {
        toast.error(
          response.status === 504
            ? "Pemeriksaan OCR terlalu lama. Coba lagi."
            : "Server tidak merespons dengan benar. Coba lagi.",
        );
        return;
      }
      if (!response.ok || !data.ok) {
        toast.error(data.error ?? "Gagal memeriksa bukti.");
        return;
      }
      if (data.verified) {
        toast.success("Nominal cocok. Invoice otomatis terverifikasi.");
      } else if (data.status === "needs_review") {
        toast.warning("Nominal belum cocok. Invoice ditandai untuk admin.");
      } else {
        toast.info("Pemeriksaan otomatis dilewati. Periksa manual.");
      }
      router.refresh();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        toast.error("Pemeriksaan OCR melebihi batas waktu. Coba lagi.");
      } else {
        toast.error("Tidak dapat menghubungi server.");
      }
    } finally {
      clearTimeout(timer);
      setChecking(null);
    }
  }

  async function uploadProof() {
    if (!selected || !proofFile) return;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", proofFile);
      const response = await fetch(`/api/invoice/${selected.id}/proof`, {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        uploadedAt?: string;
      };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal mengunggah bukti.");
        return;
      }
      toast.success("Bukti transfer berhasil diunggah.");
      setSelected({
        ...selected,
        proof_url: `/api/invoice/${selected.id}/proof/file`,
        proof_uploaded_at: data.uploadedAt ?? new Date().toISOString(),
        status: "waiting_verification",
      });
      setProofFile(null);
      router.refresh();
    } catch {
      setError("Tidak dapat menghubungi server.");
    } finally {
      setUploading(false);
    }
  }

  async function decide(
    status: "verified" | "rejected" | "cancelled" | "pending" | "waiting_verification",
  ) {
    if (!selected) return;
    if (status === "rejected" && !reason.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    setLoading(status);
    setError(null);
    try {
      const response = await fetch(`/api/admin/invoices/${selected.id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason: reason.trim() || null }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        sheets?: { ok: boolean; error?: string } | null;
      };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal mengubah status.");
        return;
      }
      const messages = {
        verified: "Pembayaran terverifikasi.",
        rejected: "Bukti ditolak.",
        cancelled: "Invoice dibatalkan.",
        pending: "Status diubah menjadi belum bayar.",
        waiting_verification: "Status diubah menjadi menunggu verifikasi.",
      } as const;
      toast.success(messages[status]);
      if (status === "verified" && data.sheets && !data.sheets.ok) {
        toast.warning(`Sinkron Sheets gagal: ${data.sheets.error}`);
      }
      setSelected(null);
      setReason("");
      setProofFile(null);
      router.refresh();
    } catch {
      setError("Tidak dapat menghubungi server.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/70 px-4 py-3">
        <p className="text-[11px] font-semibold text-stone-500">
          {sortedInvoices.length} dari {invoices.length} invoice · klik judul kolom untuk mengurutkan
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari invoice, ayah, santri, status…"
              aria-label="Cari data verifikasi"
              className="h-9 w-56 rounded-xl border border-stone-200 bg-white pl-8 pr-8 text-xs text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-emerald-700 sm:w-72"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className={buttonClasses("outline", "sm")}
          >
            <Download className="h-3.5 w-3.5" /> Ekspor CSV
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50/70 text-left text-[11px] uppercase tracking-wide text-stone-500">
              <SortHeader column="invoice" active={sortKey} ascending={ascending} onSort={toggleSort}>Invoice</SortHeader>
              <SortHeader column="family" active={sortKey} ascending={ascending} onSort={toggleSort}>Wali &amp; santri</SortHeader>
              <SortHeader column="status" active={sortKey} ascending={ascending} onSort={toggleSort}>Status</SortHeader>
              <SortHeader column="proof" active={sortKey} ascending={ascending} onSort={toggleSort}>Bukti</SortHeader>
              <SortHeader column="total" active={sortKey} ascending={ascending} onSort={toggleSort} align="right">Total</SortHeader>
              <th className="px-4 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {sortedInvoices.map((invoice) => {
              const waiting = invoice.status === "waiting_verification";
              const proofUrl = `/api/invoice/${invoice.id}/proof/file`;
              const isPdf =
                invoice.proof_url?.toLowerCase().includes(".pdf") ||
                invoice.proof_url?.toLowerCase().startsWith("data:application/pdf");
              return (
                <tr key={invoice.id} className="bg-white hover:bg-stone-50/50">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-emerald-800">
                      {invoice.invoice_no}
                      {invoice.is_demo && (
                        <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 font-sans text-[9px] font-bold text-amber-800">
                          DEMO
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[10px] text-stone-400">
                      {formatDateTime(invoice.created_at)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-stone-800">
                      <Link
                        href={`/admin/ots/${invoice.family_id}`}
                        className="hover:text-emerald-700 hover:underline"
                      >
                        {invoice.family.parent_name}
                      </Link>
                    </p>
                    <p className="text-[10px] text-stone-400">
                      <a
                        href={waLink(invoice.family.phone, `Assalamu'alaikum ${invoice.family.parent_name}, ...`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-emerald-700 hover:underline"
                      >
                        <MessageCircle className="h-3 w-3" />
                        {formatPhoneIntl(invoice.family.phone)}
                      </a>
                    </p>
                    <p className="mt-0.5 max-w-[220px] truncate text-[10px] text-stone-500">
                      {invoice.items
                        .map((item) => item.student?.name ?? item.description ?? "-")
                        .join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                        invoiceStatusTone(invoice.status),
                      )}
                    >
                      {invoiceStatusLabel(invoice.status)}
                    </span>
                    {invoice.auto_verify_status && (
                      <span
                        className={cn(
                          "mt-1 block w-fit rounded-full border px-2 py-0.5 text-[9px] font-bold",
                          invoice.auto_verify_status === "matched"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : invoice.auto_verify_status === "needs_review"
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-stone-200 bg-stone-50 text-stone-500",
                        )}
                      >
                        {invoice.auto_verify_status === "matched"
                          ? "OCR cocok"
                          : invoice.auto_verify_status === "needs_review"
                            ? "Perlu cek nominal"
                            : "OCR dilewati"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {invoice.proof_url ? (
                      <a
                        href={proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isPdf ? "PDF" : "Lihat"}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-stone-400">Belum ada</span>
                    )}
                    {invoice.proof_uploaded_at && (
                      <p className="mt-0.5 text-[10px] text-stone-400">
                        {formatDateTime(invoice.proof_uploaded_at)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-stone-800">
                    {formatRupiah(invoice.total_amount)}
                    <p className="text-[10px] font-normal text-stone-400">
                      pokok {formatRupiah(invoice.base_amount)} + {invoice.unique_code}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {invoice.proof_url && invoice.status !== "verified" && (
                        <button
                          type="button"
                          onClick={() => checkAuto(invoice)}
                          disabled={checking === invoice.id}
                          title="Jalankan OCR untuk mencocokkan nominal"
                          className={buttonClasses("ghost", "sm")}
                        >
                          {checking === invoice.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ScanLine className="h-3.5 w-3.5" />
                          )}
                          Cek OCR
                        </button>
                      )}
                      {!invoice.proof_url && invoice.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => remind(invoice)}
                          title="Kirim pengingat upload bukti via WhatsApp"
                          className={buttonClasses(
                            "outline",
                            "sm",
                            "border-amber-300 text-amber-800",
                          )}
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> Ingatkan WA
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(invoice);
                          setReason("");
                          setProofFile(null);
                          setError(null);
                        }}
                        className={buttonClasses("primary", "sm")}
                      >
                        {waiting ? "Periksa" : "Ubah status"}
                      </button>
                      <a
                        href={`/invoice/${invoice.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClasses("ghost", "sm")}
                      >
                        Buka
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center">
                  <Receipt className="mx-auto h-8 w-8 text-stone-300" />
                  <p className="mt-2 text-sm font-semibold text-stone-600">
                    Tidak ada invoice pada filter ini.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-emerald-950">
                  Periksa bukti transfer
                </h3>
                <p className="mt-0.5 font-mono text-xs text-stone-500">
                  {selected.invoice_no} • {formatRupiah(selected.total_amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100"
                aria-label="Tutup"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
              <p>
                <Link
                  href={`/admin/ots/${selected.family.id}`}
                  className="font-bold text-emerald-700 hover:underline"
                >
                  {selected.family.parent_name}
                </Link>{" "}
                •{" "}
                <a
                  href={waLink(selected.family.phone, `Assalamu'alaikum ${selected.family.parent_name}, ...`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                >
                  <MessageCircle className="h-3 w-3" />
                  {formatPhoneIntl(selected.family.phone)}
                </a>
              </p>
              <p className="mt-1">
                Kode unik: <strong className="text-amber-700">{selected.unique_code}</strong>{" "}
                • Pokok: {formatRupiah(selected.base_amount)}
              </p>
              <p className="mt-1">
                Diunggah: {formatDateTime(selected.proof_uploaded_at)}
              </p>
            </div>

            {!selected.proof_url && selected.status === "pending" && (
              <button
                type="button"
                onClick={() => remind(selected)}
                className={buttonClasses("secondary", "sm", "mt-3 w-full")}
              >
                <MessageCircle className="h-3.5 w-3.5" /> Kirim pengingat upload bukti via WhatsApp
              </button>
            )}

            {selected.proof_url ? (
              <a
                href={`/api/invoice/${selected.id}/proof/file`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline", "sm", "mt-3 w-full")}
              >
                <ExternalLink className="h-3.5 w-3.5" /> Buka bukti ukuran penuh
              </a>
            ) : (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                Bukti transfer belum diunggah.
              </p>
            )}

            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-xs font-bold text-emerald-950">
                Unggah bukti sebagai admin
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(event) => setProofFile(event.target.files?.[0] ?? null)}
                className="mt-2 block w-full text-xs text-stone-600 file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-900 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
              {proofFile && (
                <p className="mt-1 truncate text-[11px] text-stone-500">
                  {proofFile.name}
                </p>
              )}
              <button
                type="button"
                onClick={uploadProof}
                disabled={!proofFile || uploading || Boolean(loading)}
                className={buttonClasses("secondary", "sm", "mt-2 w-full")}
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                Unggah bukti
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="reject-reason"
                className="text-xs font-bold text-stone-700"
              >
                Alasan penolakan (wajib jika ditolak)
              </label>
              <textarea
                id="reject-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                placeholder="Contoh: nominal tidak sesuai / bukti kurang jelas"
                className="mt-1.5 min-h-20 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
              />
            </div>

            {error && (
              <div className="mt-3">
                <FieldError>{error}</FieldError>
              </div>
            )}

            <div className="mt-4 grid gap-2 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => decide("verified")}
                disabled={Boolean(loading)}
                className={buttonClasses("primary", "sm")}
              >
                {loading === "verified" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <BadgeCheck className="h-3.5 w-3.5" />
                )}
                Verifikasi
              </button>
              <button
                type="button"
                onClick={() => decide("rejected")}
                disabled={Boolean(loading)}
                className={buttonClasses("outline", "sm", "border-rose-200 text-rose-700")}
              >
                {loading === "rejected" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                Tolak
              </button>
              <button
                type="button"
                onClick={() => decide("cancelled")}
                disabled={Boolean(loading)}
                className={buttonClasses("ghost", "sm")}
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => decide("waiting_verification")}
                disabled={Boolean(loading)}
                className={buttonClasses("outline", "sm")}
              >
                {loading === "waiting_verification" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                Menunggu verifikasi
              </button>
              <button
                type="button"
                onClick={() => decide("pending")}
                disabled={Boolean(loading)}
                className={buttonClasses("ghost", "sm")}
              >
                {loading === "pending" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                Belum bayar
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-stone-400">
              Verifikasi akan memperbarui rekap publik dan mencoba sinkron ke
              Google Sheets jika webhook diatur.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
