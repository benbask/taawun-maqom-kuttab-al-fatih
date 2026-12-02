-- Metode pembayaran invoice: qris (default) atau manual (transfer ke bendahara).
alter table public.invoices
  add column if not exists payment_method text not null default 'qris';
