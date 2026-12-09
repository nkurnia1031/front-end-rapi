"use client"

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Activity,
  AlertTriangle,
  ArchiveRestore,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ExternalLink,
  FileText,
  MapPinned,
  Play,
  Radio,
  Search,
  ShieldCheck,
  Siren,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"

type GuideCategory = "Kejadian" | "Operasional" | "Peta & data" | "Akun & audit"
type GuideStatus = "available" | "planned"

interface GuideChapter {
  time: number
  label: string
}

interface GuideStep {
  title: string
  description: string
  icon: LucideIcon
}

interface GuideVideo {
  src: string
  poster: string
  captionsSrc: string
  durationSeconds: number
  chapters: GuideChapter[]
  transcript: string[]
  steps: GuideStep[]
  intro: string
  ariaLabel: string
  roleCta?: { href: string; label: string; icon: LucideIcon }
  nonAdminMessage?: string
  adminNote?: string
}

interface GuideEntry {
  id: string
  title: string
  description: string
  category: GuideCategory
  audience: string
  status: GuideStatus
  icon: LucideIcon
  duration?: string
  video?: GuideVideo
}

const markerTrashTranscript = [
  "Panduan hapus dan pulihkan marker. Untuk menjaga riwayat, marker tidak dihapus sekaligus. Pilih data yang perlu dihapus.",
  "Dari menu Kejadian, Posko, Titik Evakuasi, atau Marker Kustom, centang satu atau beberapa record. Pilih Hapus pilihan, lalu konfirmasi. Record berpindah ke Sampah marker dan tidak tampil lagi di peta aktif.",
  "Untuk mengelolanya, buka Kelola lalu Sampah marker. Pilih record dan tekan Pulihkan pilihan. Data kembali ke daftar aktif dengan isi yang sama.",
  "Jika memang harus dihapus, pilih Hapus permanen dan konfirmasi. Record tidak dapat dipulihkan setelah itu, tetapi catatan tindakannya tetap tersimpan di Log Aktivitas.",
  "Menu Sampah marker hanya dapat dikelola oleh admin. Data yang ditampilkan di video adalah ilustrasi dengan format yang sama seperti data dari server.",
]

const markerTrashChapters: GuideChapter[] = [
  { time: 4.3, label: "Hapus ke Sampah" },
  { time: 10.95, label: "Buka Sampah" },
  { time: 15.8, label: "Pulihkan" },
  { time: 23.95, label: "Hapus permanen" },
  { time: 31.65, label: "Cek Log" },
]

const guides: GuideEntry[] = [
  {
    id: "marker-trash",
    title: "Hapus, pulihkan, atau hapus permanen marker",
    description: "Pilih record, pindahkan ke Sampah marker, pulihkan jika dibutuhkan, atau hapus permanen dengan jejak di Log Aktivitas.",
    category: "Peta & data",
    audience: "Administrator",
    status: "available",
    icon: ArchiveRestore,
    duration: "38 detik",
    video: {
      src: "/videos/panduan-hapus-pulihkan-marker.mp4",
      poster: "/videos/panduan-hapus-pulihkan-marker-poster-v2.png",
      captionsSrc: "/videos/panduan-hapus-pulihkan-marker.vtt",
      durationSeconds: 38.2,
      chapters: markerTrashChapters,
      transcript: markerTrashTranscript,
      intro: "Ikuti alur memilih record, memindahkannya ke Sampah marker, memulihkan data, dan menghapusnya permanen bila diperlukan.",
      ariaLabel: "Video panduan hapus dan pulihkan marker dengan narasi bahasa Indonesia dan caption",
      roleCta: { href: "/dashboard/trash", label: "Buka Sampah marker", icon: Trash2 },
      nonAdminMessage: "Minta admin membuka menu Sampah marker untuk mengelola record.",
      adminNote: "Hanya admin yang dapat memindahkan data ke Sampah, memulihkan, atau menghapus permanen. Semua aksi tersebut tercatat di Log Aktivitas.",
      steps: [
        { title: "Pindahkan ke Sampah", description: "Centang record, pilih Hapus pilihan, lalu konfirmasi. Data tidak langsung dihapus permanen.", icon: Trash2 },
        { title: "Pulihkan bila diperlukan", description: "Buka Sampah marker, pilih record, lalu tekan Pulihkan pilihan.", icon: ArchiveRestore },
        { title: "Hapus permanen jika yakin", description: "Record tidak dapat dipulihkan. Tindakan tetap tercatat di Log Aktivitas.", icon: CheckCircle2 },
      ],
    },
  },
  {
    id: "report-incident",
    title: "Buat laporan kejadian",
    description: "Isi informasi kejadian, lokasi, tingkat urgensi, dan bukti pendukung agar laporan siap ditindaklanjuti.",
    category: "Kejadian",
    audience: "Anggota",
    status: "planned",
    icon: AlertTriangle,
  },
  {
    id: "manage-incident",
    title: "Tinjau kejadian dan perbarui statusnya",
    description: "Temukan laporan, cek detail dan dampak, lalu perbarui status penanganan sampai selesai.",
    category: "Kejadian",
    audience: "Administrator",
    status: "planned",
    icon: ClipboardList,
  },
  {
    id: "member-tracking",
    title: "Mulai Live Tracking di lapangan",
    description: "Pilih unit yang ditugaskan, izinkan akses GPS, perbarui status, kirim SOS bila perlu, lalu hentikan tracking dengan benar.",
    category: "Operasional",
    audience: "Anggota lapangan",
    status: "planned",
    icon: Radio,
  },
  {
    id: "operator-tracking",
    title: "Kelola unit, roster, dispatch, dan SOS",
    description: "Siapkan unit dan personel, kirim dispatch ke kejadian, lalu tindak lanjuti status dispatch dan alert SOS.",
    category: "Operasional",
    audience: "Administrator",
    status: "planned",
    icon: Siren,
  },
  {
    id: "map-resources",
    title: "Kelola Posko dan Titik Evakuasi",
    description: "Tambahkan dan perbarui lokasi sumber daya agar informasi yang tampil di peta tetap berguna bagi tim.",
    category: "Peta & data",
    audience: "Administrator",
    status: "planned",
    icon: MapPinned,
  },
  {
    id: "custom-markers",
    title: "Buat marker kustom dan atur jenisnya",
    description: "Atur jenis marker, tambahkan titik ke peta, dan pastikan detail lokasi mudah dikenali.",
    category: "Peta & data",
    audience: "Administrator",
    status: "planned",
    icon: Activity,
  },
  {
    id: "members-access",
    title: "Kelola akun anggota dan akses",
    description: "Cari akun, periksa status aktif, dan kelola informasi serta hak akses sesuai tanggung jawabnya.",
    category: "Akun & audit",
    audience: "Administrator",
    status: "planned",
    icon: Users,
  },
  {
    id: "logs-reports",
    title: "Baca Log Aktivitas dan laporan kejadian",
    description: "Telusuri catatan perubahan, gunakan filter laporan, dan ekspor ringkasan saat dibutuhkan.",
    category: "Akun & audit",
    audience: "Administrator",
    status: "planned",
    icon: FileText,
  },
]

const categories: Array<"Semua" | GuideCategory> = [
  "Semua",
  "Kejadian",
  "Operasional",
  "Peta & data",
  "Akun & audit",
]

export function GuidesPage() {
  const { session } = useAuth()
  const isAdmin = session?.user.role === "admin"
  const [selectedGuide, setSelectedGuide] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("Semua")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [selectedGuide])

  return (
    <div ref={scrollRef} className="flex h-full min-h-0 flex-col overflow-y-auto bg-background">
      {selectedGuide && guides.find((guide) => guide.id === selectedGuide)?.video ? (
        <GuideVideoDetail
          guide={guides.find((guide) => guide.id === selectedGuide)!}
          isAdmin={isAdmin}
          onBack={() => setSelectedGuide(null)}
        />
      ) : (
        <GuideLibrary
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onOpenGuide={setSelectedGuide}
          onSearchChange={(event) => setSearch(event.target.value)}
          search={search}
        />
      )}
    </div>
  )
}

function GuideLibrary({
  activeCategory,
  onCategoryChange,
  onOpenGuide,
  onSearchChange,
  search,
}: {
  activeCategory: (typeof categories)[number]
  onCategoryChange: (category: (typeof categories)[number]) => void
  onOpenGuide: (id: string) => void
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void
  search: string
}) {
  const normalizedSearch = search.trim().toLocaleLowerCase("id-ID")
  const filteredGuides = useMemo(() => guides.filter((guide) => {
    const matchesCategory = activeCategory === "Semua" || guide.category === activeCategory
    const matchesSearch = !normalizedSearch || `${guide.title} ${guide.description} ${guide.category} ${guide.audience}`
      .toLocaleLowerCase("id-ID")
      .includes(normalizedSearch)
    return matchesCategory && matchesSearch
  }), [activeCategory, normalizedSearch])
  const availableGuides = filteredGuides.filter((guide) => guide.status === "available")
  const plannedGuides = filteredGuides.filter((guide) => guide.status === "planned")

  return (
    <>
      <header className="border-b border-border bg-card px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl items-start gap-3">
          <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-selected text-primary">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Pusat bantuan</p>
            <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">Library Panduan RAPI</h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              Pilih panduan sesuai tugas. Video yang tersedia bisa langsung dibuka; topik lainnya disusun berdasarkan alur kerja aplikasi.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-operational sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Cari panduan</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              value={search}
              onChange={onSearchChange}
              placeholder="Cari topik panduan..."
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <p className="shrink-0 text-sm text-muted-foreground" role="status" aria-live="polite">
            {guides.filter((guide) => guide.status === "available").length} video tersedia
            <span aria-hidden="true"> · </span>
            {guides.filter((guide) => guide.status === "planned").length} topik berikutnya
          </p>
        </div>

        <nav aria-label="Filter kategori panduan" className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={activeCategory === category}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${activeCategory === category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-muted"}`}
            >
              {category}
            </button>
          ))}
        </nav>

        {availableGuides.length > 0 && (
          <section aria-labelledby="available-guides-title" className="mt-7">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 id="available-guides-title" className="text-base font-bold text-foreground">Siap ditonton</h2>
                <p className="mt-1 text-sm text-muted-foreground">Klik kartu untuk membuka video dan transkripnya.</p>
              </div>
              <span className="rounded-full bg-surface-selected px-2.5 py-1 text-xs font-semibold text-primary">{availableGuides.length} tersedia</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {availableGuides.map((guide) => <AvailableGuideCard key={guide.id} guide={guide} onOpen={() => onOpenGuide(guide.id)} />)}
            </div>
          </section>
        )}

        {plannedGuides.length > 0 && (
          <section aria-labelledby="planned-guides-title" className="mt-8">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="planned-guides-title" className="text-base font-bold text-foreground">Panduan berikutnya</h2>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
                  Urutan awal mengikuti kebutuhan utama: melaporkan dan menangani kejadian, operasi lapangan, lalu pengelolaan data dan administrasi.
                </p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">Rencana konten</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {plannedGuides.map((guide) => (
                <PlannedGuideCard key={guide.id} guide={guide} priority={guides.filter((item) => item.status === "planned").findIndex((item) => item.id === guide.id) + 1} />
              ))}
            </div>
          </section>
        )}

        {filteredGuides.length === 0 && (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-card px-5 py-12 text-center">
            <Search className="mx-auto size-6 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-foreground">Panduan tidak ditemukan</p>
            <p className="mt-1 text-sm text-muted-foreground">Coba kata kunci atau kategori lain.</p>
          </div>
        )}
      </main>
    </>
  )
}

function AvailableGuideCard({ guide, onOpen }: { guide: GuideEntry; onOpen: () => void }) {
  const poster = guide.video?.poster
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group overflow-hidden rounded-xl border border-border bg-card text-left shadow-operational transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Buka video panduan: ${guide.title}`}
    >
      <div className="relative aspect-video overflow-hidden bg-[#101714]">
        {poster ? (
          <Image
            src={poster}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : <span className="absolute inset-0 bg-gradient-to-br from-[#102b22] via-[#1b4934] to-[#101714]" aria-hidden="true" />}
        <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
          </span>
        </div>
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[11px] font-semibold text-white">
          <Clock3 className="size-3" aria-hidden="true" />{guide.duration}
        </span>
      </div>
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-surface-selected px-2.5 py-1 text-[11px] font-semibold text-primary">{guide.category}</span>
          <span className="text-[11px] text-muted-foreground">{guide.audience}</span>
        </div>
        <h3 className="mt-3 text-sm font-bold leading-5 text-foreground">{guide.title}</h3>
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{guide.description}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          Tonton panduan <Play className="size-3" aria-hidden="true" />
        </span>
      </div>
    </button>
  )
}

function PlannedGuideCard({ guide, priority }: { guide: GuideEntry; priority: number }) {
  const Icon = guide.icon
  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-operational">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Prioritas {priority}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{guide.category}</span>
        <span className="text-[11px] text-muted-foreground">{guide.audience}</span>
      </div>
      <h3 className="mt-3 text-sm font-bold leading-5 text-foreground">{guide.title}</h3>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{guide.description}</p>
      <p className="mt-4 border-t border-border pt-3 text-xs font-medium text-muted-foreground">Video belum tersedia</p>
    </article>
  )
}

function GuideVideoDetail({ guide, isAdmin, onBack }: { guide: GuideEntry; isAdmin: boolean; onBack: () => void }) {
  const videoConfig = guide.video!
  const CtaIcon = videoConfig.roleCta?.icon
  const videoRef = useRef<HTMLVideoElement>(null)
  const [activeChapter, setActiveChapter] = useState(-1)

  const updateActiveChapter = () => {
    const currentTime = videoRef.current?.currentTime ?? 0
    const chapterIndex = videoConfig.chapters.reduce(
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
    <>
      <header className="border-b border-border bg-card px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Button type="button" variant="ghost" onClick={onBack} className="-ml-3 gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke library panduan
          </Button>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-selected px-2.5 py-1 text-xs font-semibold text-primary">{guide.category}</span>
            <span className="text-xs text-muted-foreground">Video panduan · sekitar {guide.duration}</span>
          </div>
          <h1 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">{guide.title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{videoConfig.intro}</p>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)] lg:px-8">
        <section aria-labelledby="guide-video-title" className="min-w-0">
          <h2 id="guide-video-title" className="sr-only">Video: {guide.title}</h2>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-operational">
            <video
              ref={videoRef}
              className="aspect-video w-full bg-[#101714]"
              controls
              playsInline
              preload="metadata"
              onTimeUpdate={updateActiveChapter}
              onSeeked={updateActiveChapter}
              poster={videoConfig.poster}
              aria-label={videoConfig.ariaLabel}
            >
              <source src={videoConfig.src} type="video/mp4" />
              <track kind="captions" src={videoConfig.captionsSrc} srcLang="id" label="Bahasa Indonesia" default />
              Browser Anda belum mendukung pemutar video. Baca transkrip panduan di bawah.
            </video>
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-foreground">
                Caption bahasa Indonesia tampil di video.{" "}
                <a className="font-semibold text-primary underline underline-offset-2" href={videoConfig.captionsSrc} download>
                  Unduh file caption (.vtt)
                </a>
              </p>
              {isAdmin && videoConfig.roleCta && CtaIcon ? (
                <Button asChild variant="outline" className="shrink-0 gap-2">
                  <Link href={videoConfig.roleCta.href}>
                    <CtaIcon className="size-4" aria-hidden="true" />
                    {videoConfig.roleCta.label}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              ) : videoConfig.nonAdminMessage ? (
                <p className="text-xs text-muted-foreground">{videoConfig.nonAdminMessage}</p>
              ) : null}
            </div>
          </div>

          <nav aria-label="Pilih bagian video" className="mt-3 rounded-xl border border-border bg-card p-3 shadow-operational">
            <p className="mb-2 text-xs font-semibold text-foreground">Langsung ke bagian</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {videoConfig.chapters.map((chapter, index) => (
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
              {videoConfig.transcript.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </details>
        </section>

        <aside className="space-y-4">
          <section aria-labelledby="guide-steps-title" className="rounded-xl border border-border bg-card p-4 shadow-operational sm:p-5">
            <h2 id="guide-steps-title" className="font-semibold text-foreground">Alur singkat</h2>
            <ol className="mt-4 space-y-4">
              {videoConfig.steps.map((step) => {
                const StepIcon = step.icon
                return (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-selected text-primary"><StepIcon className="size-4" aria-hidden="true" /></span>
                    <div><h3 className="text-sm font-semibold text-foreground">{step.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{step.description}</p></div>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="rounded-xl border border-info/25 bg-info-bg p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-info-text" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-foreground">Khusus admin</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{videoConfig.adminNote}</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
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
    </>
  )
}
