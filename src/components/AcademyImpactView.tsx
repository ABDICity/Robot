import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  FolderOpen,
  MessageSquare,
  Square,
} from "lucide-react";
import { CodersClubSection } from "./CodersClubSection";
import { CorporateCommunitySection } from "./CorporateCommunitySection";
import { CreationLabSection } from "./CreationLabSection";
import { SantriValuesSection } from "./SantriValuesSection";
import { MEDIA_ASSETS } from "../lib/fleetData";
import type { NavView, RobotUnit } from "../types/fleet";

interface AcademyImpactViewProps {
  robots: RobotUnit[];
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

const STORAGE_KEY_PROGRESS = "kinetika_academy_progress_v1";
const STORAGE_KEY_CHARTER = "kinetika_academy_charter_v1";

interface CurriculumModule {
  id: string;
  title: string;
  outcome: string;
  duration: string;
  targetView: NavView;
  actionLabel: string;
}

interface LearningTrack {
  id: string;
  code: string;
  title: string;
  audience: string;
  summary: string;
  modules: CurriculumModule[];
}

const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: "foundation",
    code: "01",
    title: "Fondasi Robotika, Keselamatan & Etika",
    audience: "Siswa SMK, Mahasiswa Awal & Teknisi Baru",
    summary:
      "Menanamkan disiplin keselamatan manusia di atas kecepatan serta pemahaman menyeluruh mengenai sensor dan nilai moral teknologi.",
    modules: [
      {
        id: "f-safety",
        title: "Disiplin Fail-Safe, E-Stop & Inspeksi Sensor LiDAR",
        outcome:
          "Mampu membaca skor kepercayaan LiDAR, suhu motor, dan menjalankan prosedur henti darurat.",
        duration: "90 mnt",
        targetView: "fleet",
        actionLabel: "Buka Manajemen Unit",
      },
      {
        id: "f-ethics",
        title: "Prinsip Maqashid Syariah dalam Desain Robot Layanan",
        outcome:
          "Menyusun batasan privasi kamera, mode jeda ibadah, dan adab komunikasi sopan.",
        duration: "60 mnt",
        targetView: "islamicity",
        actionLabel: "Tinjau Islamicity Kaffah",
      },
      {
        id: "f-modular",
        title: "Arsitektur Modular Lokal & Kemudahan Perbaikan",
        outcome:
          "Memilih suku cadang tersedia di dalam negeri guna menekan biaya servis dan limbah elektronik.",
        duration: "75 mnt",
        targetView: "blueprints",
        actionLabel: "Lihat Konsep Lokal",
      },
    ],
  },
  {
    id: "coding",
    code: "02",
    title: "Praktik Kode, Otomasi & Analitik Data",
    audience: "Calon Insinyur Perangkat Lunak & Tim Riset Kampus",
    summary:
      "Mengubah teori menjadi skrip nyata yang mengendalikan armada langsung, memprediksi risiko, dan mengekspor data untuk evaluasi.",
    modules: [
      {
        id: "c-js",
        title: "Otomasi Penjaga Baterai & Reroute Termal (JavaScript)",
        outcome:
          "Menulis dan menyimulasikan aturan perlindungan armada langsung di ruang kerja aman.",
        duration: "90 mnt",
        targetView: "coding",
        actionLabel: "Buka Coding Studio",
      },
      {
        id: "c-esp32",
        title: "Firmware Edge AI & Tombol E-Stop (MicroPython ESP32)",
        outcome:
          "Menyiapkan kode kontrol lokal yang tetap aman saat jaringan cloud melemah.",
        duration: "120 mnt",
        targetView: "coding",
        actionLabel: "Uji Template ESP32",
      },
      {
        id: "c-json",
        title: "Audit Data Telemetri JSON & Evaluasi Indeks Risiko",
        outcome:
          "Menganalisis distribusi p90 baterai, suhu, dan latensi untuk pengambilan keputusan berbasis data.",
        duration: "60 mnt",
        targetView: "analytics",
        actionLabel: "Buka Analitik Prediktif",
      },
    ],
  },
  {
    id: "venture",
    code: "03",
    title: "Membangun Usaha Robotika yang Bermakna",
    audience: "Founder Muda, Komunitas UMKM & Pengelola Pesantren/Desa",
    summary:
      "Merancang model bisnis sehat yang cepat memberi manfaat nyata, membuka lapangan kerja teknisi lokal, dan berkelanjutan secara finansial.",
    modules: [
      {
        id: "v-problem",
        title: "Memilih Masalah Nyata: Kios Halal, UMKM, atau Agritech",
        outcome:
          "Memvalidasi calon pengguna awal sebelum membangun perangkat keras skala besar.",
        duration: "75 mnt",
        targetView: "blueprints",
        actionLabel: "Bandingkan Konsep",
      },
      {
        id: "v-sdgs",
        title: "Mengukur Dampak Sosial, Energi & Emisi (SDGs)",
        outcome:
          "Menyusun bukti dampak kuantitatif untuk mitra industri, hibah riset, dan investor etis.",
        duration: "60 mnt",
        targetView: "sdgs",
        actionLabel: "Buka Dampak SDGs",
      },
      {
        id: "v-audit",
        title: "Tata Kelola Transparan & Pelaporan Audit Harian",
        outcome:
          "Menjalankan rutinitas unduh laporan PDF/CSV sebagai standar akuntabilitas usaha.",
        duration: "45 mnt",
        targetView: "overview",
        actionLabel: "Ke Ringkasan Armada",
      },
    ],
  },
];

interface BusinessModel {
  id: "barista" | "runner" | "agritech";
  name: string;
  tagline: string;
  whyItMatters: string;
  monthlyRevenuePerUnit: number;
  monthlyCostPerUnit: number;
  capexPerUnit: number;
  beneficiariesPerUnitYear: number;
  beneficiaryUnit: string;
}

const BUSINESS_MODELS: BusinessModel[] = [
  {
    id: "barista",
    name: "Kios Minuman Halal Cerdas",
    tagline: "Cepat balik modal di ruang terkendali",
    whyItMatters:
      "Menyediakan standar higienis konsisten, menciptakan peran baru bagi operator muda & perajin kopi lokal, serta membiayai program magang dari arus kas sehat.",
    monthlyRevenuePerUnit: 24_000_000,
    monthlyCostPerUnit: 14_500_000,
    capexPerUnit: 68_000_000,
    beneficiariesPerUnitYear: 18,
    beneficiaryUnit: "mitra bahan lokal & siswa magang",
  },
  {
    id: "runner",
    name: "Armada Sewa Table Runner UMKM",
    tagline: "Layanan berbagi biaya untuk kedai & ruang publik",
    whyItMatters:
      "Membuat teknologi otonom terjangkau bagi UMKM lewat skema sewa bulanan ringan tanpa beban investasi besar sekaligus melatih teknisi servis setempat.",
    monthlyRevenuePerUnit: 8_500_000,
    monthlyCostPerUnit: 3_900_000,
    capexPerUnit: 38_000_000,
    beneficiariesPerUnitYear: 6,
    beneficiaryUnit: "UMKM kuliner & teknisi muda",
  },
  {
    id: "agritech",
    name: "Layanan Rover Agritech Desa",
    tagline: "Ketahanan pangan & pengurangan pestisida",
    whyItMatters:
      "Membantu kelompok tani memantau kesehatan tanaman lebih dini, menekan biaya kimia, dan menarik kembali minat generasi muda pada sektor pangan modern.",
    monthlyRevenuePerUnit: 11_000_000,
    monthlyCostPerUnit: 5_400_000,
    capexPerUnit: 52_000_000,
    beneficiariesPerUnitYear: 28,
    beneficiaryUnit: "keluarga petani & penyuluh muda",
  },
];

const rupiahFmt = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function AcademyImpactView({
  robots,
  onNavigate,
  onConsult,
}: AcademyImpactViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string>("foundation");
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? (JSON.parse(raw) as string[]) : ["f-safety", "c-js"];
    } catch {
      return ["f-safety", "c-js"];
    }
  });

  const [selectedModelId, setSelectedModelId] =
    useState<BusinessModel["id"]>("runner");
  const [unitCount, setUnitCount] = useState(4);
  const [scholarshipPct, setScholarshipPct] = useState(15);

  const [charterNote, setCharterNote] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEY_CHARTER) ||
        "Membimbing 10 teknisi muda per tahun agar mampu merakit, merawat, dan mengoperasikan robotika bermanfaat bagi komunitas lokal."
      );
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHARTER, charterNote);
    } catch {
      // ignore
    }
  }, [charterNote]);

  const activeTrack =
    LEARNING_TRACKS.find((t) => t.id === activeTrackId) || LEARNING_TRACKS[0];

  const totalModules = LEARNING_TRACKS.reduce(
    (acc, t) => acc + t.modules.length,
    0,
  );

  const safeFleetPct = useMemo(() => {
    const safe = robots.filter((r) => r.status !== "terkendala").length;
    return Math.round((safe / Math.max(1, robots.length)) * 100);
  }, [robots]);

  const learningUnitsCount = useMemo(
    () =>
      robots.filter(
        (r) =>
          r.scale === "kecil" ||
          r.type === "Robot Barista Kios" ||
          r.type === "Table Runner UMKM" ||
          r.type === "Rover Agritech",
      ).length,
    [robots],
  );

  const selectedModel =
    BUSINESS_MODELS.find((m) => m.id === selectedModelId) || BUSINESS_MODELS[0];

  const projection = useMemo(() => {
    const monthlyRevenue = selectedModel.monthlyRevenuePerUnit * unitCount;
    const monthlyCost = selectedModel.monthlyCostPerUnit * unitCount;
    const monthlySurplus = Math.max(0, monthlyRevenue - monthlyCost);
    const totalCapex = selectedModel.capexPerUnit * unitCount;
    const scholarshipMonthly = Math.round(
      monthlySurplus * (scholarshipPct / 100),
    );
    const retainedMonthly = monthlySurplus - scholarshipMonthly;
    const bepMonths =
      retainedMonthly > 0 ? Math.ceil(totalCapex / retainedMonthly) : 0;
    const yearlyBeneficiaries =
      selectedModel.beneficiariesPerUnitYear * unitCount;
    const youthSlotsPerYear = Math.max(
      1,
      Math.floor((scholarshipMonthly * 12) / 6_000_000),
    );

    return {
      monthlyRevenue,
      monthlyCost,
      monthlySurplus,
      scholarshipMonthly,
      retainedMonthly,
      bepMonths,
      yearlyBeneficiaries,
      youthSlotsPerYear,
    };
  }, [selectedModel, unitCount, scholarshipPct]);

  function toggleModule(id: string) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-8">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[280px] flex items-end">
        {!heroFailed ? (
          <img
            src={MEDIA_ASSETS.academyMentors}
            alt="Mentor teknik senior Indonesia membimbing dua mahasiswa memeriksa robot layanan otonom di laboratorium"
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/55 to-slate-950/15"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-3xl space-y-3">
          <p className="text-xs font-medium text-blue-300 tracking-wide">
            Akademi & Dampak Bisnis · Kinetika Cloud
          </p>
          <h1
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-tight"
            style={{ textWrap: "balance" }}
          >
            Bimbing generasi penerus dan bangun usaha yang bermakna.
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
            Ruang belajar terstruktur untuk mendampingi talenta muda menguasai robotika yang aman dan beretika, sekaligus merancang unit usaha mandiri yang memberi manfaat sosial nyata serta berkelanjutan.
          </p>
        </div>
      </section>

      {/* Live Alignment Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Progres Kurikulum Mentor
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-blue-700 dark:text-blue-400">
            {completedIds.length}
            <span className="text-sm font-normal text-slate-400">
              /{totalModules}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Modul praktik lintas 3 jalur
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unit Siap Praktik Lapangan
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {learningUnitsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Robot skala mikro & konsep lokal
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Slot Pelatihan / Tahun
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {projection.youthSlotsPerYear}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Dari alokasi {scholarshipPct}% surplus usaha
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Disiplin Keselamatan Armada
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {safeFleetPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Unit aktif tanpa kendala kritis
          </p>
        </div>
      </div>

      {/* Core Values, Vision/Mission & Scope IT / SantriCity Club Ecosystem */}
      <SantriValuesSection onNavigate={onNavigate} onConsult={onConsult} />

      {/* Future Creators Lab: Creation is the goal, technology is the tool */}
      <CreationLabSection onNavigate={onNavigate} onConsult={onConsult} />

      {/* Coders Club: A club, not a course */}
      <CodersClubSection onNavigate={onNavigate} onConsult={onConsult} />

      {/* The Community for Corporates: Improve business performance during holiday periods */}
      <CorporateCommunitySection
        robots={robots}
        onNavigate={onNavigate}
        onConsult={onConsult}
      />

      {/* Interactive Mentorship Tracks */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Kurikulum Pendampingan Generasi Penerus
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih jalur belajar untuk menandai modul selesai dan langsung berlatih di halaman terkait.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("kurikulum")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Buka Kurikulum DAI (Google Drive)
            </button>
            <button
              type="button"
              onClick={() =>
                onConsult(
                  `Rancang sesi mentoring 1 minggu untuk mahasiswa dan teknisi muda pada jalur "${activeTrack.title}" menggunakan unit aktif di Kinetika Cloud saat ini (${robots.length} unit, progres ${completedIds.length}/${totalModules} modul).`,
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Susun Modul dengan AI
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 divide-y divide-slate-100 dark:divide-slate-800 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            {LEARNING_TRACKS.map((track) => {
              const selected = track.id === activeTrackId;
              const doneCount = track.modules.filter((m) =>
                completedIds.includes(m.id),
              ).length;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveTrackId(track.id)}
                  className={`w-full text-left px-6 py-4 transition-colors ${
                    selected
                      ? "bg-blue-50/70 dark:bg-blue-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-blue-700 dark:text-blue-400">
                      Jalur {track.code}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {doneCount}/{track.modules.length}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {track.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {track.audience}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {activeTrack.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {activeTrack.summary}
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              {activeTrack.modules.map((mod) => {
                const done = completedIds.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      className="flex items-start gap-3 text-left flex-1"
                    >
                      {done ? (
                        <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-medium leading-snug ${
                            done
                              ? "text-slate-500 line-through dark:text-slate-400"
                              : "text-slate-900 dark:text-slate-100"
                          }`}
                        >
                          {mod.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {mod.outcome} · {mod.duration}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate(mod.targetView)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 pl-7 sm:pl-0"
                    >
                      {mod.actionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Purposeful Business Builder + Charter */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Business Impact Calculator */}
        <section className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Simulator Model Usaha Bermakna
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Uji keberlanjutan ekonomi sekaligus porsi surplus yang dialokasikan kembali untuk pelatihan generasi muda.
            </p>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BUSINESS_MODELS.map((model) => {
                const selected = model.id === selectedModelId;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setSelectedModelId(model.id)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {model.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {model.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {selectedModel.whyItMatters}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Jumlah Unit Dikelola
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {unitCount} unit
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={unitCount}
                  onChange={(e) => setUnitCount(Number(e.target.value))}
                  aria-label="Jumlah unit dikelola"
                  className="w-full accent-blue-700"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Alokasi Beasiswa & Pelatihan Muda
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {scholarshipPct}% surplus
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={40}
                  step={5}
                  value={scholarshipPct}
                  onChange={(e) => setScholarshipPct(Number(e.target.value))}
                  aria-label="Persentase alokasi beasiswa"
                  className="w-full accent-emerald-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
              <div className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Surplus Bersih / Bulan
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {rupiahFmt.format(projection.monthlySurplus)}
                </p>
              </div>
              <div className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Dana Beasiswa / Bulan
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {rupiahFmt.format(projection.scholarshipMonthly)}
                </p>
              </div>
              <div className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Estimasi Balik Modal
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {projection.bepMonths} bulan
                </p>
              </div>
              <div className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Penerima Manfaat / Tahun
                </p>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                  {projection.yearlyBeneficiaries}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {selectedModel.beneficiaryUnit}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Estimasi indikatif sebelum pajak & bergantung pada lokasi operasional aktual.
              </p>
              <button
                type="button"
                onClick={() =>
                  onConsult(
                    `Bantu susun strategi bisnis 90 hari pertama untuk model "${selectedModel.name}" dengan ${unitCount} unit (estimasi surplus ${rupiahFmt.format(
                      projection.monthlySurplus,
                    )}/bulan, alokasi ${scholarshipPct}% untuk program pelatihan generasi muda yang menghasilkan sekitar ${
                      projection.youthSlotsPerYear
                    } slot/tahun, serta estimasi BEP ${projection.bepMonths} bulan).`,
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Diskusikan Rencana Usaha
              </button>
            </div>
          </div>
        </section>

        {/* Leadership Charter & Commitments */}
        <aside className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Piagam Misi & Komitmen
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tersimpan otomatis di perangkat sebagai kompas harian tim Anda.
            </p>
          </div>

          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="mission-charter"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Dampak Generasi Berikutnya
              </label>
              <textarea
                id="mission-charter"
                rows={4}
                value={charterNote}
                onChange={(e) => setCharterNote(e.target.value)}
                placeholder="Tuliskan misi mentoring dan dampak usaha yang ingin Anda wujudkan..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                3 Prinsip Usaha yang Bermakna
              </p>
              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">
                    1. Menguatkan Manusia:
                  </strong>{" "}
                  Teknologi memperbesar martabat, keterampilan, dan kesejahteraan pekerja lokal.
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">
                    2. Transparan & Aman:
                  </strong>{" "}
                  Setiap inovasi tunduk pada standar keselamatan fisik, kejujuran data, dan audit berkala.
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-slate-100">
                    3. Bertumbuh Berkelanjutan:
                  </strong>{" "}
                  Laba sehat menjadi bahan bakar untuk beasiswa, riset lokal, dan kelestarian bumi.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onConsult(
                  `Evaluasi piagam misi berikut dan berikan 3 langkah konkret bulan ini agar bisnis robotika kami benar-benar berdampak bagi generasi berikutnya: "${charterNote}"`,
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              Minta Masukan Mentor AI
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
