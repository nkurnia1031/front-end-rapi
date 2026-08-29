import Link from "next/link"

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-background px-6 py-10">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center shadow-operational">
        <p className="text-sm font-semibold text-primary">RAPI Kota Dumai</p>
        <h1 className="mt-3 text-2xl font-bold text-foreground">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Tautan yang dibuka tidak tersedia atau sudah dipindahkan. Kembali ke area kerja untuk melanjutkan.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Kembali ke Dashboard
        </Link>
      </section>
    </main>
  )
}
