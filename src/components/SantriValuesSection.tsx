import { useState } from "react";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Lightbulb,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import type { NavView } from "../types/fleet";

interface SantriValuesSectionProps {
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

const PDF_PROFILE_URL =
  "/assets/aistudio/Scope_IT_Education_Business_Profile_2027_V26.12.1_fd74ffbb.pdf";

const CORE_VALUES = [
  {
    id: "innovation",
    title: "Inovasi",
    subtitle: "Innovation",
    description:
      "Program berkualitas yang menginspirasi pikiran muda dan mengubah konsumen menjadi pencipta.",
    icon: Lightbulb,
    accent: "text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40",
  },
  {
    id: "integrity",
    title: "Integritas",
    subtitle: "Integrity",
    description:
      "Menjadi dasar utama dalam membangun hubungan dengan klien, sekolah, pesantren, dan mitra.",
    icon: ShieldCheck,
    accent:
      "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    id: "santri-centred",
    title: "Berpusat pada Santri",
    subtitle: "Santri Student-centred",
    description: "Perjalanan belajar santri selalu menjadi prioritas utama.",
    icon: Users,
    accent:
      "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
  },
  {
    id: "collaboration",
    title: "Kolaborasi & Dampak",
    subtitle: "Collaboration and impact",
    description:
      "Bekerja sebagai satu tim dan komunitas untuk memajukan literasi digital.",
    icon: Star,
    accent:
      "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40",
  },
];

const SYSTEM_HIERARCHY = [
  {
    layer: "KLUB",
    label: "SantriCity Club",
    detail: "Satu ekosistem belajar untuk setiap pusat & pesantren",
  },
  {
    layer: "JALUR",
    label: "Stream Spesialisasi",
    detail: "Contoh: Pembuatan Gim 2D (Blok), Python, atau Robotika",
  },
  {
    layer: "LEVEL",
    label: "Tahapan Penguasaan",
    detail: "Contoh: Level 1 Dasar Arkade (10 Misi · 100 Pelajaran)",
  },
  {
    layer: "MISI",
    label: "Rangkaian Proyek",
    detail: "Contoh: Gim Tangkap Buah, Sirkuit ESP32, atau Sensor Jarak",
  },
  {
    layer: "CAPAIAN",
    label: "Achievement & Portofolio",
    detail: "Bukti keterampilan nyata yang dicatat sepanjang perjalanan belajar",
  },
];

const LEARNING_PATHWAY = [
  {
    step: "01",
    age: "Usia 5–6",
    title: "Little Coders",
    desc: "Pengenalan tetikus, papan ketik, dan ide koding awal lewat gambar, cerita, dan panduan suara.",
  },
  {
    step: "02",
    age: "Mulai Usia 7",
    title: "Fondasi",
    desc: "Tahap Rookie dan Trainee—santri mencoba beragam bidang sebelum menentukan pilihan.",
  },
  {
    step: "03",
    age: "Setelah Fondasi",
    title: "Asesmen",
    desc: "Sistem menyusun rekomendasi jalur belajar sesuai minat dan tingkat pemahaman peserta.",
  },
  {
    step: "04",
    age: "Spesialisasi",
    title: "Pilih Jalur (Stream)",
    desc: "Peserta mendalami jalur yang diminati serta menuntaskan Level dan Misi secara terarah.",
  },
  {
    step: "05",
    age: "Jangka Panjang",
    title: "Pencapaian",
    desc: "Setiap prestasi terekam rapi membentuk perjalanan belajar selama 5 tahun hingga siap industri.",
  },
];

interface StreamGroup {
  id: string;
  category: string;
  items: Array<{ name: string; status: "available" | "roadmap" }>;
}

const STREAM_GROUPS: StreamGroup[] = [
  {
    id: "coding",
    category: "Koding & Perangkat Lunak",
    items: [
      { name: "Python", status: "available" },
      { name: "JavaScript & Web", status: "available" },
      { name: "Scratch", status: "available" },
      { name: "Pembuatan Gim 2D (Blok & Python)", status: "available" },
      { name: "Desain Situs Web (HTML & CSS)", status: "available" },
      { name: "Desain Aplikasi", status: "available" },
      { name: "UI/UX & Desain Produk Digital", status: "roadmap" },
      { name: "Pemrograman & Koding Musik", status: "roadmap" },
    ],
  },
  {
    id: "making",
    category: "Rekayasa & Pembuatan",
    items: [
      { name: "Desain 3D (Cubo Workshop)", status: "available" },
      { name: "Elektronika Dasar", status: "available" },
      { name: "Desain Sirkuit (ESP32 Circuit Lab)", status: "available" },
      { name: "Robotika & Arduino", status: "available" },
      { name: "Internet of Things (IoT)", status: "roadmap" },
      { name: "Teknologi Drone", status: "roadmap" },
      { name: "Animasi 3D & Efek Visual", status: "roadmap" },
      { name: "Teknologi Hijau", status: "roadmap" },
    ],
  },
  {
    id: "ai",
    category: "AI, Data & Masa Depan",
    items: [
      { name: "Kecerdasan Buatan (AI)", status: "available" },
      { name: "Sains Data & Analitik", status: "roadmap" },
      { name: "AR, VR & Teknologi Imersif", status: "roadmap" },
      { name: "Jaringan & Teknologi Internet", status: "roadmap" },
    ],
  },
  {
    id: "safety",
    category: "Keamanan, Berpikir & Keluarga",
    items: [
      { name: "Literasi Digital & Keamanan Daring", status: "available" },
      { name: "Little Coders (Usia 5–6)", status: "available" },
      { name: "Keamanan Siber", status: "roadmap" },
      { name: "Think Lab", status: "roadmap" },
      { name: "Focus Lab", status: "roadmap" },
      { name: "Kelas Pendamping Orang Tua", status: "roadmap" },
    ],
  },
];

const THINK_LAB_PILLARS = [
  {
    no: "1",
    title: "Berpikir Komputasional",
    desc: "Teka-teki logika, pola, dan memecah masalah kompleks menjadi langkah sederhana.",
  },
  {
    no: "2",
    title: "Algoritma & Pemecahan Masalah",
    desc: "Diagram alur, pengurutan, pencarian, pengujian, serta penyempurnaan solusi.",
  },
  {
    no: "3",
    title: "Komputasi Matematis",
    desc: "Pola bilangan, lembar kerja data, simulasi, dan pemahaman peluang.",
  },
  {
    no: "4",
    title: "Otomasi Algoritmik",
    desc: "Mengubah rancangan solusi menjadi program nyata dengan Scratch atau Python.",
  },
];

const MINDHACK_TRACKS = [
  {
    title: "Koding & Animasi",
    desc: "Simulasi interaktif yang menjawab tantangan keberlanjutan lingkungan.",
  },
  {
    title: "Desain & Pemodelan 3D",
    desc: "Model 3D kreatif untuk merespons persoalan ekologi nyata.",
  },
  {
    title: "Elektronika & Robotika",
    desc: "Proyek perangkat keras dan robotika untuk merawat kelestarian bumi.",
  },
];

export function SantriValuesSection({
  onNavigate,
  onConsult,
}: SantriValuesSectionProps) {
  const [streamFilter, setStreamFilter] = useState<
    "all" | "available" | "roadmap"
  >("all");

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header: Vision, Mission & Target 2027 */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 tracking-wide">
              Profil Pendidikan & Nilai Inti · SantriCity Club × Kinetika Cloud
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
              style={{ textWrap: "balance" }}
            >
              Nilai inti & ekosistem belajar dari nol hingga siap industri
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Mengadaptasi struktur teruji jaringan edukasi teknologi digital regional untuk mencetak generasi santri dan anak Indonesia yang kreatif, berintegritas, dan berdampak nyata.
            </p>
          </div>

          <a
            href={PDF_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            Lihat Profil Lengkap (PDF)
          </a>
        </div>

        {/* Vision, Mission & Regional Target Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 p-5 text-white space-y-1.5">
            <p className="text-[11px] font-medium text-blue-300 tracking-wide">
              Visi
            </p>
            <p className="text-sm leading-relaxed text-slate-100">
              Menjadi penyelenggara pendidikan teknologi digital terdepan bagi generasi usia sekolah dengan pengalaman belajar yang terencana, berkualitas, dan siap menghadapi abad ke-21.
            </p>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-800 p-5 text-white space-y-1.5">
            <p className="text-[11px] font-medium text-emerald-300 tracking-wide">
              Misi
            </p>
            <p className="text-sm leading-relaxed text-slate-100">
              Memberdayakan generasi pencipta berikutnya lewat pembelajaran teknologi yang interaktif, menyenangkan, dan sarat nilai pendidikan.
            </p>
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-5 flex flex-col justify-center">
              <p className="font-mono text-2xl font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                100
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                Target pusat belajar aktif regional 2027
              </p>
            </div>
            <div className="p-5 flex flex-col justify-center">
              <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                20.000+
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                Siswa & santri yang ditargetkan terjangkau
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Values */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Nilai Inti (Core Values)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Empat prinsip utama yang menuntun kurikulum, pendampingan mentor, dan kemitraan SantriCity Club.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {CORE_VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 p-5 space-y-3"
              >
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center ${val.accent}`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {val.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {val.subtitle}
                  </p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* System Hierarchy & 5-Step Learning Pathway */}
      <div className="grid grid-cols-1 xl:grid-cols-12 border-b border-slate-200 dark:border-slate-800 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="xl:col-span-5 p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Struktur Sistem Belajar
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Setiap santri mengikuti alur terstruktur: Klub › Jalur › Level › Misi › Pencapaian.
            </p>
          </div>
          <div className="space-y-2">
            {SYSTEM_HIERARCHY.map((row) => (
              <div
                key={row.layer}
                className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 border-l-4 border-l-blue-700 dark:border-l-blue-500 bg-slate-50/50 dark:bg-slate-950/30 px-3.5 py-2.5"
              >
                <span className="font-mono text-[10px] font-semibold text-blue-700 dark:text-blue-400 w-16 shrink-0 mt-0.5">
                  {row.layer}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {row.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {row.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Jalur Belajar 5 Tahap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Rute bertahap dari klik pertama hingga keterampilan spesialis siap industri.
              </p>
            </div>
            <Compass className="h-4.5 w-4.5 text-blue-700 dark:text-blue-400 shrink-0" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {LEARNING_PATHWAY.map((item) => (
              <div
                key={item.step}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
              >
                <div className="flex items-center gap-2.5 sm:w-36 shrink-0">
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {item.step}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.age}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Streams Catalog + Think Lab Roadmap */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Katalog Jalur Pembelajaran (Streams)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Materi yang tersedia saat ini dan jalur pengembangan berikutnya.
            </p>
          </div>
          <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-1 self-start sm:self-auto">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "available", label: "Tersedia Saat Ini" },
                { id: "roadmap", label: "Pengembangan" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStreamFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  streamFilter === opt.id
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STREAM_GROUPS.map((group) => {
            const visibleItems =
              streamFilter === "all"
                ? group.items
                : group.items.filter((i) => i.status === streamFilter);
            return (
              <div
                key={group.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {group.category}
                </h4>
                {visibleItems.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Tidak ada jalur pada filter ini.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {visibleItems.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-start gap-2 text-xs leading-snug"
                      >
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                            item.status === "available"
                              ? "bg-blue-600 dark:bg-blue-400"
                              : "border border-slate-400 dark:border-slate-500"
                          }`}
                        />
                        <span
                          className={
                            item.status === "available"
                              ? "text-slate-800 dark:text-slate-200 font-medium"
                              : "text-slate-500 dark:text-slate-400"
                          }
                        >
                          {item.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Think Lab preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/35 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-700 dark:text-blue-400 shrink-0" />
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Peta Jalan Think Lab (Dalam Pengembangan)
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {THINK_LAB_PILLARS.map((p) => (
              <div
                key={p.no}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1"
              >
                <p className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                  0{p.no}
                </p>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {p.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MindHack 2026 Highlight */}
      <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-slate-50/40 dark:bg-slate-950/30">
        <div className="space-y-4 max-w-3xl">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
            <Trophy className="h-4.5 w-4.5 shrink-0" />
            <p className="text-xs font-semibold tracking-wide">
              MindHack 2026 · Guardians of the Planet · Usia 7–17 Tahun
            </p>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Turnamen teknologi internasional yang menantang tim muda di tiga level (<em>Wizards</em>, <em>Heroes</em>, dan <em>Masters</em>) untuk memecahkan masalah kelestarian bumi bersama peserta dari Australia, Myanmar, Malaysia, Afrika Selatan, dan Thailand.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {MINDHACK_TRACKS.map((track) => (
              <div
                key={track.title}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {track.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {track.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 shrink-0 w-full lg:w-64">
          <button
            type="button"
            onClick={() =>
              onConsult(
                "Susun rencana latihan 4 minggu bagi tim santri untuk mengikuti kompetisi MindHack 2026 (tema Guardians of the Planet) dengan landasan Nilai Inti SantriCity Club: Inovasi, Integritas, Berpusat pada Santri, serta Kolaborasi & Dampak.",
              )
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-xs font-medium text-white transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            Rancang Persiapan MindHack
          </button>
          <button
            type="button"
            onClick={() => onNavigate("kurikulum")}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
          >
            Buka Kurikulum DAI
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
