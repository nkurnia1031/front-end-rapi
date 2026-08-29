"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { BookOpen, MapPinned, Radio, ShieldAlert, UserRoundCog } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/hooks/use-auth"
import Navbar from "@/components/navbar"

const docs = [
  {
    title: "Dashboard",
    icon: MapPinned,
    text: "Gunakan Dashboard sebagai pusat peta operasional per kejadian. Klik marker untuk melihat status, lokasi, kebutuhan, korban, aktivitas, lampiran, dan progres penanganan satu kejadian.",
  },
  {
    title: "Pelaporan dan Pembaruan",
    icon: ShieldAlert,
    text: "Buat atau perbarui laporan dari Dashboard dan halaman Kejadian. Pelapor anggota disimpan sebagai relasi, sedangkan nama/callsign/telepon manual disimpan di field terpisah.",
  },
  {
    title: "Ringkasan Operasional",
    icon: BookOpen,
    text: "Ringkasan Operasional menggabungkan kejadian, kebutuhan, korban, distribusi, posko, dan titik evakuasi untuk keputusan cepat: prioritas, kesenjangan logistik, kapasitas, dan tindak lanjut.",
  },
  {
    title: "Manajemen Pengguna",
    icon: UserRoundCog,
    text: "Admin mengelola akun login dan profil umum dari tabel pengguna. Data anggota seperti callsign, KTA, dan radio tetap diperbarui lewat API anggota panel.rapi.",
  },
]

const technicalGuides = [
  "Semua halaman manajemen memakai pagination server-side dengan ukuran halaman 10, 50, atau Semua. Pilihan Semua tetap dibatasi backend agar browser tidak berat.",
  "Pencarian dikirim ke API sebagai query server-side, lalu halaman di-reset ke halaman 1 saat pencarian, filter, atau batas data berubah.",
  "Filter status, kategori, level, lokasi, dan tanggal dikirim sebagai parameter API, bukan difilter lokal di browser.",
  "Filter tanggal memakai nilai eksplisit sehingga hasil daftar konsisten untuk laporan operasional harian.",
  "Aksi Detail membuka drawer atau tampilan detail, sedangkan Perbarui membuka form edit dengan kontrak field yang sama seperti Tambah.",
  "Dashboard berfokus pada pemantauan marker individual. Ringkasan Operasional berfokus pada keputusan dan menyediakan tautan ke detail atau pembaruan data.",
]

export default function TentangPage() {
  const router = useRouter()
  const { session, login, logout, isLoggingIn } = useAuth()
  const [activeMenu] = useState("tentang")

  const handleLogout = () => {
    logout()
    toast.success("Berhasil keluar")
    router.push("/")
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <Navbar
        activeMenu={activeMenu}
        onMenuChange={() => {}}
        session={session}
        onLogin={login}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
      />
      <main className="flex-1 overflow-y-auto">
        <section className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex items-center gap-2 text-primary">
                <Radio className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wide">RAPI Kota Dumai</span>
              </div>
              <h1 className="text-3xl font-bold text-foreground">Tentang Aplikasi</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Sistem Manajemen Bencana RAPI membantu pelaporan, pemetaan, koordinasi posko, dan dokumentasi
                penanganan kejadian di wilayah Kota Dumai.
              </p>
            </div>
            <Image
              src="/RAPI KOTA DUMAI (4).png"
              alt="RAPI Kota Dumai"
              width={970}
              height={250}
              className="h-20 w-auto object-contain"
            />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-foreground">Panduan Penggunaan</h2>
            <p className="text-sm text-muted-foreground">Ringkasan alur kerja utama di aplikasi.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {docs.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-lg border border-border bg-card p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-10">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-foreground">Panduan Teknis Operasional</h2>
            <p className="text-sm text-muted-foreground">
              Catatan singkat untuk admin, operator, dan developer saat membaca data manajemen.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-3 md:grid-cols-2">
              {technicalGuides.map((item) => (
                <div key={item} className="rounded-lg border border-border bg-background p-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
