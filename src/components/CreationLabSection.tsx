import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  Code2,
  MessageSquare,
  Square,
} from "lucide-react";
import { MEDIA_ASSETS } from "../lib/fleetData";
import type { NavView } from "../types/fleet";

interface CreationLabSectionProps {
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

const STORAGE_KEY_CREATOR_MISSIONS = "kinetika_creator_missions_v1";

const SHIFT_HABITS = [
  {
    id: "games",
    consumer: "Sekadar memainkan gim digital",
    creator: "Merancang aturan main, skor, dan logika rintangan sendiri",
    prompt: "Mulai dengan mengubah satu ambang aturan di Coding It Yourself.",
  },
  {
    id: "videos",
    consumer: "Hanya menonton video robot di media sosial",
    creator: "Memprogram cara robot berbelok, berhenti, dan menjaga keselamatan",
    prompt: "Uji template tombol E-Stop dan sensor ultrasonik MicroPython.",
  },
  {
    id: "apps",
    consumer: "Menggulir aplikasi sehari-hari secara pasif",
    creator: "Membuat alat sederhana yang membantu keluarga, sekolah, atau warga",
    prompt: "Tulis aturan penjaga baterai agar armada terhindar dari henti mendadak.",
  },
  {
    id: "defaults",
    consumer: "Menerima pengaturan bawaan tanpa bertanya",
    creator: "Menguji keadilan, privasi, hemat energi, dan keselamatan sejak awal",
    prompt: "Periksa metrik risiko armada dan unduh laporan audit harian.",
  },
];

const CAREER_BRIDGES = [
  {
    id: "health",
    field: "Kesehatan & Kepedulian",
    title: "Alat Bantu yang Manusiawi",
    example:
      "Calon dokter, perawat, dan terapis yang memahami sensor serta otomasi dapat merancang pengantar obat dan alat pengingat yang lebih aman.",
  },
  {
    id: "earth",
    field: "Lingkungan & Pertanian",
    title: "Pengelolaan Air & Pangan Cerdas",
    example:
      "Calon pegiat lingkungan dan petani modern dapat memadukan kamera mini serta rover untuk mengenali gangguan tanaman lebih dini.",
  },
  {
    id: "creative",
    field: "Seni, Desain & Bisnis",
    title: "Produk Inovatif & Kewirausahaan",
    example:
      "Calon desainer, pendidik, dan wirausahawan yang kreatif dengan teknologi mampu mengubah gagasan berani menjadi usaha yang tepercaya.",
  },
];

const CREATOR_MISSIONS = [
  {
    id: "cm-sketch",
    title: "Gambar sketsa robot penolong untuk rumah atau sekolah",
    detail: "Tentukan masalah yang dibantu dan letakkan tombol berhenti darurat (E-Stop).",
  },
  {
    id: "cm-code",
    title: "Ubah satu aturan di Coding It Yourself",
    detail: "Sesuaikan batas baterai atau suhu lalu jalankan mode Simulasi dengan aman.",
  },
  {
    id: "cm-explain",
    title: "Ceritakan cara kerja kodemu kepada orang lain",
    detail: "Jelaskan input, logika keputusan, dan pengaman dengan bahasa sederhana.",
  },
  {
    id: "cm-share",
    title: "Ukur satu perbaikan nyata",
    detail: "Perhatikan penghematan energi, berkurangnya hambatan, atau waktu yang terbantu.",
  },
];

export function CreationLabSection({
  onNavigate,
  onConsult,
}: CreationLabSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [mindsetMode, setMindsetMode] = useState<"creator" | "consumer">(
    "creator",
  );
  const [checkedMissions, setCheckedMissions] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CREATOR_MISSIONS);
      return raw ? (JSON.parse(raw) as string[]) : ["cm-sketch"];
    } catch {
      return ["cm-sketch"];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CREATOR_MISSIONS,
        JSON.stringify(checkedMissions),
      );
    } catch {
      // ignore
    }
  }, [checkedMissions]);

  function toggleMission(id: string) {
    setCheckedMissions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Split Feature Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200 dark:border-slate-800">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tracking-wide">
            Lab Kreator Masa Depan · Dari Konsumen Menjadi Pencipta
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            Kreasi adalah tujuannya, teknologi adalah alatnya
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Teknologi adalah ruang bermain digital anak-anak masa kini. Hampir setiap anak sudah memiliki akses ke perangkat digital, tetapi kami ingin anak-anak Indonesia mampu menciptakan teknologi, bukan sekadar mengonsumsinya.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            Kami percaya seluruh anak Indonesia akan mendapatkan manfaat besar dari keterampilan ini. Dunia kerja masa depan membutuhkan generasi yang kreatif, cermat, dan bijak memanfaatkan teknologi, apa pun jalur karier yang mereka pilih.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("coding")}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5" />
              Buka Coding It Yourself
            </button>
            <button
              type="button"
              onClick={() =>
                onConsult(
                  "Rancang tantangan robotika dan koding interaktif selama 30 menit untuk anak-anak Indonesia usia 9–12 tahun dengan prinsip 'Kreasi adalah tujuannya, teknologi adalah alatnya', agar mereka beralih dari konsumen pasif menjadi pencipta teknologi yang percaya diri.",
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Buat tantangan anak dengan AI
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-slate-100 dark:bg-slate-800">
          {!imgFailed ? (
            <img
              src={MEDIA_ASSETS.kidsCreatorLab}
              alt="Anak-anak sekolah Indonesia yang ceria bekerja sama merakit dan memprogram robot modular di ruang belajar terang"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center p-6 text-xs text-slate-500">
              Ruang belajar kreator muda
            </div>
          )}
        </div>
      </div>

      {/* Consumer vs Creator Interactive Switch + First Creator Checklist */}
      <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="xl:col-span-7 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Mengubah Pola Pikir Ruang Bermain Digital
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Bandingkan kebiasaan konsumsi pasif dengan kebiasaan berkreasi aktif.
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(
                [
                  { id: "consumer", label: "Konsumen" },
                  { id: "creator", label: "Kreator" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMindsetMode(opt.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mindsetMode === opt.id
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {SHIFT_HABITS.map((habit, idx) => (
              <div key={habit.id} className="p-4 flex items-start gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-400 mt-0.5 shrink-0">
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${
                      mindsetMode === "creator"
                        ? "text-emerald-800 dark:text-emerald-300"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {mindsetMode === "creator" ? habit.creator : habit.consumer}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {mindsetMode === "creator"
                      ? habit.prompt
                      : `Naik tingkat menjadi Kreator: ${habit.creator}.`}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 3 Career Bridges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {CAREER_BRIDGES.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-4 space-y-1.5"
              >
                <p className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                  {item.field}
                </p>
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.example}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive First Creator Missions */}
        <div className="xl:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Daftar Misi Kreator Pertama
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Empat langkah sederhana membangun kepercayaan diri berkarya dengan teknologi.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {checkedMissions.length}/{CREATOR_MISSIONS.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {CREATOR_MISSIONS.map((m) => {
                const done = checkedMissions.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMission(m.id)}
                    className="w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    {done ? (
                      <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p
                        className={`text-xs font-medium leading-snug ${
                          done
                            ? "text-slate-500 line-through dark:text-slate-400"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {m.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {m.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("coding")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
          >
            Coba skrip kreator pertamamu
            <ArrowRight className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
          </button>
        </div>
      </div>
    </section>
  );
}
