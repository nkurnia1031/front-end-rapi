"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import {
  ArchiveRestore,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  ExternalLink,
  Play,
  ShieldCheck,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"

const transcript = [
  "Panduan hapus dan pulihkan marker. Untuk menjaga riwayat, marker tidak dihapus sekaligus. Pilih data yang perlu dihapus.",
  "Dari menu Kejadian, Posko, Titik Evakuasi, atau Marker Kustom, centang satu atau beberapa record. Pilih Hapus pilihan, lalu konfirmasi. Record berpindah ke Sampah marker dan tidak tampil lagi di peta aktif.",
  "Untuk mengelolanya, buka Kelola lalu Sampah marker. Pilih record dan tekan Pulihkan pilihan. Data kembali ke daftar aktif dengan isi yang sama.",
  "Jika memang harus dihapus, pilih Hapus permanen dan konfirmasi. Record tidak dapat dipulihkan setelah itu, tetapi catatan tindakannya tetap tersimpan di Log Aktivitas.",
  "Menu Sampah marker hanya dapat dikelola oleh admin. Data yang ditampilkan di video adalah ilustrasi dengan format yang sama seperti data dari server.",
]

const chapters = [
  { time: 4.3, label: "Hapus ke Sampah" },
  { time: 10.95, label: "Buka Sampah" },
  { time: 15.8, label: "Pulihkan" },
  { time: 23.95, label: "Hapus permanen" },
  { time: 31.65, label: "Cek Log" },
]

export function GuidesPage() {
  const { session } = useAuth()
  const isAdmin = session?.user.role === "admin"
  const videoRef = useRef<HTMLVideoElement>(null)
  const [activeChapter, setActiveChapter] = useState(-1)

  const updateActiveChapter = () => {
    const currentTime = videoRef.current?.currentTime ?? 0
    const chapterIndex = chapters.reduce(
      (index, chapter, candidateIndex) => currentTime >= chapter.time ? candidateIndex : index,
      -1,
    )
    setActiveChapter((previous) => previous === chapterIndex ? previous : chapterIndex)
  }

  const playChapter = (time: number, index: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = time
    setActiveChapter(index)
    void video.play().catch(() => undefined)
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto bg-background">
      <header className="border-b border-border bg-card px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl items-start gap-3">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-selected text-primary">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Pusat bantuan</p>
            <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">Panduan penggunaan RAPI</h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              Video singkat untuk membantu mengelola data dan memahami alur kerja di aplikasi.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)] lg:px-8">
        <section aria-labelledby="marker-guide-title" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-selected px-2.5 py-1 text-xs font-semibold text-primary">Pengelolaan marker</span>
            <span className="text-xs text-muted-foreground">Video panduan · sekitar 38 detik</span>
          </div>
          <h2 id="marker-guide-title" className="text-lg font-bold text-foreground sm:text-xl">
            Hapus, pulihkan, atau hapus permanen marker
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Ikuti alur memilih record, memindahkannya ke Sampah marker, memulihkan data, dan menghapusnya permanen bila diperlukan.
          </p>

          <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card shadow-operational">
            <video
              ref={videoRef}
              className="aspect-video w-full bg-[#101714]"
              controls
              playsInline
              preload="metadata"
              onTimeUpdate={updateActiveChapter}
              onSeeked={updateActiveChapter}
              poster="/videos/panduan-hapus-pulihkan-marker-poster-v2.png"
              aria-label="Video panduan hapus dan pulihkan marker dengan narasi bahasa Indonesia dan caption"
            >
              <source src="/videos/panduan-hapus-pulihkan-marker.mp4" type="video/mp4" />
              Browser Anda belum mendukung pemutar video. Baca transkrip panduan di bawah.
            </video>
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-foreground">
                Caption bahasa Indonesia tampil di video.{" "}
                <a
                  className="font-semibold text-primary underline underline-offset-2"
                  href="/videos/panduan-hapus-pulihkan-marker.vtt"
                  download
                >
                  Unduh file caption (.vtt)
                </a>
              </p>
              {isAdmin ? (
                <Button asChild variant="outline" className="shrink-0 gap-2">
                  <Link href="/dashboard/trash">
                    <Trash2 className="size-4" aria-hidden="true" />
                    Buka Sampah marker
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">Minta admin membuka menu Sampah marker untuk mengelola record.</p>
              )}
            </div>
          </div>

          <nav aria-label="Pilih bagian video" className="mt-3 rounded-xl border border-border bg-card p-3 shadow-operational">
            <p className="mb-2 text-xs font-semibold text-foreground">Langsung ke bagian</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {chapters.map((chapter, index) => (
                <button
                  key={chapter.label}
                  type="button"
                  aria-label={`Putar mulai: ${chapter.label}`}
                  aria-pressed={activeChapter === index}
                  onClick={() => playChapter(chapter.time, index)}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeChapter === index ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`}
                >
                  <Play className="size-3" aria-hidden="true" />
                  {chapter.label}
                </button>
              ))}
            </div>
          </nav>

          <details className="mt-4 rounded-xl border border-border bg-card p-4 shadow-operational">
            <summary className="cursor-pointer text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Baca transkrip video
            </summary>
            <div className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
              {transcript.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </details>
        </section>

        <aside className="space-y-4">
          <section aria-labelledby="guide-steps-title" className="rounded-xl border border-border bg-card p-4 shadow-operational sm:p-5">
            <h2 id="guide-steps-title" className="font-semibold text-foreground">Alur singkat</h2>
            <ol className="mt-4 space-y-4">
              <li className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-selected text-primary"><Trash2 className="size-4" aria-hidden="true" /></span>
                <div><h3 className="text-sm font-semibold text-foreground">Pindahkan ke Sampah</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Centang record, pilih Hapus pilihan, lalu konfirmasi. Data tidak langsung dihapus permanen.</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-selected text-primary"><ArchiveRestore className="size-4" aria-hidden="true" /></span>
                <div><h3 className="text-sm font-semibold text-foreground">Pulihkan bila diperlukan</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Buka Sampah marker, pilih record, lalu tekan Pulihkan pilihan.</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-danger-bg text-danger-text"><CheckCircle2 className="size-4" aria-hidden="true" /></span>
                <div><h3 className="text-sm font-semibold text-foreground">Hapus permanen jika yakin</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Record tidak dapat dipulihkan. Tindakan tetap tercatat di Log Aktivitas.</p></div>
              </li>
            </ol>
          </section>

          <section className="rounded-xl border border-info/25 bg-info-bg p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-info-text" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-foreground">Khusus admin</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Hanya admin yang dapat memindahkan data ke Sampah, memulihkan, atau menghapus permanen. Semua aksi tersebut tercatat di Log Aktivitas.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <CircleHelp className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-foreground">Tentang data video</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Tampilan mengikuti antarmuka aplikasi dan bentuk data server. Nama serta ID pada video adalah data ilustrasi, bukan record produksi.
                </p>
              </div>
            </div>
          </section>
        </aside>
      </main>
    </div>
  )
}
