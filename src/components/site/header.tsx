"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  HandHeart,
  Menu,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "@/components/site/logo";
import { UserLogoutButton } from "@/components/public/user-logout-button";
import { buttonClasses } from "@/components/ui/button";
import { waLink } from "@/lib/format";

const WA_MESSAGE =
  "Assalamu'alaikum, saya ingin bertanya tentang Ta'awun Maqom Kuttab Al Fatih Lampung.";

const baseLinks = [
  { href: "/#kebutuhan", label: "Kebutuhan" },
  { href: "/#rekap", label: "Rekap Ta'awun" },
  { href: "/#alur", label: "Alur" },
  { href: "/rekap", label: "Rekapitulasi" },
  { href: "/verifikasi", label: "Verifikasi" },
];

export function SiteHeader({
  siteName,
  contactWhatsApp,
  signedIn = false,
}: {
  siteName: string;
  contactWhatsApp: string;
  signedIn?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formFocused, setFormFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      Boolean(target.closest("input, textarea, select, [contenteditable='true']"));

    const onFocusIn = (event: FocusEvent) => {
      if (isField(event.target)) setFormFocused(true);
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        if (!isField(document.activeElement)) setFormFocused(false);
      }, 0);
    };
    const onInput = (event: Event) => {
      if (isField(event.target)) setFormFocused(true);
    };

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("input", onInput);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("input", onInput);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function closeOnOutside(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function closeOnKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnKey);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnKey);
    };
  }, [menuOpen]);

  const links = [
    ...baseLinks,
    signedIn
      ? { href: "/akun", label: "Akun" }
      : { href: "/masuk", label: "Masuk" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b border-black/10 backdrop-blur-[10px] transition-transform duration-300 ${
        formFocused ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="min-w-0" aria-label={siteName}>
          <Logo siteName={siteName} hideNameOnMobile />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-stone-600 transition-colors hover:bg-emerald-900/5 hover:text-emerald-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {contactWhatsApp && (
            <a
              href={waLink(contactWhatsApp, WA_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses(
                "outline",
                "sm",
                "hidden whitespace-nowrap lg:inline-flex",
              )}
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              WhatsApp
            </a>
          )}
          <Link
            href="/admin"
            aria-label="Masuk ke panel admin"
            title="Masuk Admin"
            className={buttonClasses(
              "ghost",
              "sm",
              "w-9 shrink-0 px-0 text-stone-500",
            )}
            onClick={() => setMenuOpen(false)}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <Link
            href={signedIn ? "/tambah" : "/daftar"}
            aria-label={
              signedIn ? "Tambah Ta'awun" : "Daftar Maqom & Ta'awun"
            }
            className={buttonClasses("primary", "sm", "shrink-0 whitespace-nowrap")}
            onClick={() => setMenuOpen(false)}
          >
            {signedIn ? (
              <>
                <HandHeart className="h-3.5 w-3.5 shrink-0 sm:hidden" />
                <span className="sm:hidden">Tambah</span>
                <span className="hidden sm:inline">Tambah Ta&apos;awun</span>
              </>
            ) : (
              <>
                <span className="sm:hidden">Daftar</span>
                <span className="hidden sm:inline">
                  Daftar Maqom &amp; Ta&apos;awun
                </span>
              </>
            )}
          </Link>
          {signedIn && <UserLogoutButton compact />}

          <div className="relative lg:hidden" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-700 shadow-sm transition active:translate-y-px"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-black/10 bg-white/10 p-2 shadow-xl ring-1 ring-black/5 backdrop-blur-[10px]">
                {contactWhatsApp && (
                  <a
                    href={waLink(contactWhatsApp, WA_MESSAGE)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="mb-1 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    <span className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" /> Tanya via WhatsApp
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex items-center justify-between rounded-xl border-t border-stone-100 px-3 py-2.5 text-sm font-semibold text-stone-500 hover:bg-stone-50"
                >
                  Panel Admin
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
