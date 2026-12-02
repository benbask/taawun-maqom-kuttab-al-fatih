"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint } from "@/components/ui/field";
import { compressImage } from "@/lib/image-compress";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const dropzoneBase =
  "group relative flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-6 text-center shadow-sm transition duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:translate-y-px active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:translate-y-0 motion-reduce:active:scale-100";

export function InvoiceProofUploader({
  invoiceId,
  rejected = false,
}: {
  invoiceId: string;
  rejected?: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    function openPicker() {
      inputRef.current?.click();
    }
    window.addEventListener("taawun:open-proof", openPicker);
    return () => window.removeEventListener("taawun:open-proof", openPicker);
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function pick(next: File | null) {
    setError(null);
    if (!next) return;
    if (!ALLOWED.includes(next.type)) {
      setError("Format harus JPG, PNG, WEBP, atau PDF.");
      return;
    }
    if (next.size > MAX_BYTES) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }
    const chosen = next.type.startsWith("image/") ? await compressImage(next) : next;
    if (chosen.size > MAX_BYTES) {
      setError("Ukuran file masih terlalu besar. Coba crop atau foto ulang bukti.");
      return;
    }
    setFile(chosen);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(chosen.type.startsWith("image/") ? URL.createObjectURL(chosen) : null);
  }

  function clearFile() {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function upload() {
    if (!file) {
      setError("Pilih file bukti transfer terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90_000);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch(`/api/invoice/${invoiceId}/proof`, {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      let data: {
        ok?: boolean;
        error?: string;
        status?: string;
        autoVerify?: string;
      };
      try {
        data = (await response.json()) as typeof data;
      } catch {
        setError(
          response.status === 413
            ? "Ukuran bukti terlalu besar untuk dikirim. Coba foto/crop ulang atau unggah file lebih kecil."
            : "Server belum merespons dengan benar. Periksa koneksi lalu coba lagi.",
        );
        return;
      }
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Gagal mengunggah bukti. Silakan coba lagi.");
        return;
      }
      if (data.status === "verified") {
        toast.success("Nominal cocok. Pembayaran otomatis terverifikasi.");
      } else if (data.autoVerify === "needs_review") {
        toast.success("Bukti terkirim. Nominal perlu diperiksa admin.");
      } else if (data.autoVerify === "skipped") {
        toast.success("Bukti terkirim. Pemeriksaan otomatis dilewati; admin akan memeriksa.");
      } else {
        toast.success("Bukti transfer terkirim. Menunggu verifikasi admin.");
      }
      clearFile();
      router.refresh();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setError(
          "Unggahan melebihi batas waktu. Bukti mungkin sudah tersimpan; muat ulang halaman untuk memeriksa.",
        );
      } else {
        setError("Tidak dapat menghubungi server.");
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700 ring-1 ring-emerald-100">
          <Upload className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-stone-900">
            {rejected ? "Unggah ulang bukti transfer" : "Unggah bukti transfer"}
          </h3>
          <p className="text-xs text-stone-500">
            JPG, PNG, WEBP, atau PDF. Maksimal 5 MB.
          </p>
        </div>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void pick(event.dataTransfer.files?.[0] ?? null);
          }}
          aria-label={
            file
              ? `Ganti bukti transfer. File terpilih: ${file.name}`
              : "Pilih atau tarik file bukti transfer"
          }
          className={cn(
            dropzoneBase,
            dragging
              ? "border-emerald-500 bg-emerald-50 shadow"
              : file
                ? "border-emerald-300 bg-emerald-50/60 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow"
                : "border-stone-300 bg-stone-50/60 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow",
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Pratinjau bukti transfer"
              className="mx-auto max-h-56 rounded-xl object-contain shadow-sm"
            />
          ) : file ? (
            <>
              <FileCheck2 className="h-8 w-8 text-emerald-600" />
              <p className="text-sm font-semibold text-stone-800">{file.name}</p>
              <p className="text-xs text-stone-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-600 shadow-sm">
                <ImagePlus className="h-3.5 w-3.5" /> Ganti file
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 transition group-hover:scale-105 group-hover:bg-emerald-200">
                <ImagePlus className="h-6 w-6" />
              </span>
              <p className="text-sm font-semibold text-stone-800">
                Klik untuk pilih file, atau tarik ke sini
              </p>
              <p className="text-xs text-stone-500">Screenshot / foto bukti transfer</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
                <Upload className="h-3.5 w-3.5" /> Pilih file
              </span>
            </>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void pick(event.target.files?.[0] ?? null);
          }}
        />
      </div>

      {file && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={clearFile}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <X className="h-4 w-4" /> Hapus file
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => void upload()}
            loading={loading}
            loadingText="Mengirim & memeriksa"
            className="w-full shadow-md hover:shadow-lg sm:w-auto"
          >
            <Upload className="h-5 w-5" />
            Kirim bukti
          </Button>
        </div>
      )}

      {error && <FieldError>{error}</FieldError>}
      <FieldHint>
        Pastikan nominal, tanggal, dan status transaksi terlihat jelas pada bukti.
      </FieldHint>
    </div>
  );
}
