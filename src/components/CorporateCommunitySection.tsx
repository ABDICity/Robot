import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckSquare,
  MessageSquare,
  Square,
} from "lucide-react";
import type { NavView, RobotUnit } from "../types/fleet";

interface CorporateCommunitySectionProps {
  robots: RobotUnit[];
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

const STORAGE_KEY_CORP_CHECKS = "kinetika_corp_holiday_checks_v1";

const VALUE_PILLARS = [
  {
    code: "01",
    title: "Menjaga fokus tim selama masa liburan",
    desc: "Anak-anak karyawan mengikuti sesi klub koding dan robotika yang aman saat libur sekolah, sehingga orang tua yang bekerja tetap tenang, hadir penuh, dan produktif.",
  },
  {
    code: "02",
    title: "Ubah program CSR menjadi keahlian nyata",
    desc: "Dukung akses belajar Koding Gim, Pengembangan Web, Cetak 3D, dan Robotika bagi keluarga karyawan sekaligus generasi muda di komunitas sekitar.",
  },
  {
    code: "03",
    title: "Jaga SLA & semangat tim di musim puncak",
    desc: "Padukan kepedulian manusia dengan kesiapan armada otonom guna menekan kelelahan, lembur berlebih, dan hambatan operasional di periode libur.",
  },
];

const PARTNERSHIP_TIERS = [
  {
    id: "starter",
    name: "Mitra Tim",
    fit: "Hingga 25 keluarga karyawan",
    summary:
      "Kuota kursi khusus selama libur sekolah dilengkapi ringkasan perkembangan anak setiap kuartal.",
    includes: [
      "Akses klub mingguan & liburan 1–2 jam",
      "Pendampingan proyek bersama pelatih",
      "Laporan keterlibatan keluarga tiap kuartal",
    ],
  },
  {
    id: "performance",
    name: "Mitra Kinerja Liburan",
    fit: "25–150 keluarga karyawan",
    summary:
      "Program keberlanjutan operasional penuh yang diselaraskan dengan siklus puncak logistik atau akhir tahun.",
    includes: [
      "Jadwal prioritas saat pekan liburan sibuk",
      "Hari pameran karya keluarga perusahaan",
      "Ringkasan dampak kehadiran & fokus HR",
    ],
  },
  {
    id: "community",
    name: "Pemimpin Dampak Komunitas",
    fit: "150+ karyawan & hub regional",
    summary:
      "Klub inovasi kolaboratif yang menghubungkan mentor perusahaan, teknologi armada, dan beasiswa pelajar lokal.",
    includes: [
      "Skema beasiswa pendamping bagi siswa sekitar",
      "Demo robotika di lokasi & relawan mentor",
      "Laporan tahunan dampak SDGs & tata kelola",
    ],
  },
];

const HOLIDAY_CHECKLIST = [
  {
    id: "hc-calendar",
    title: "Selaraskan jadwal klub dengan kalender libur sekolah & musim puncak",
    detail: "Umumkan tanggal lebih awal agar orang tua yang bekerja dapat mengatur jadwal tenang.",
  },
  {
    id: "hc-auto",
    title: "Aktifkan skrip pengaman baterai & suhu sebelum lonjakan permintaan",
    detail: "Pastikan armada otonom tetap andal saat tim bertugas dengan formasi lebih ramping.",
  },
  {
    id: "hc-mentor",
    title: "Tunjuk 2–4 insinyur atau manajer internal sebagai mentor tamu",
    detail: "Inspirasi anak dan remaja dengan kisah karier serta praktik nyata.",
  },
  {
    id: "hc-audit",
    title: "Jadwalkan evaluasi laporan CSV/PDF operasional & dampak mingguan",
    detail: "Pantau keberlanjutan SLA, peringatan risiko, dan partisipasi secara berdampingan.",
  },
];

export function CorporateCommunitySection({
  robots,
  onNavigate,
  onConsult,
}: CorporateCommunitySectionProps) {
  const [employeeCount, setEmployeeCount] = useState(60);
  const [holidayWeeks, setHolidayWeeks] = useState(6);
  const [selectedTierId, setSelectedTierId] = useState<string>("performance");
  const [checks, setChecks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CORP_CHECKS);
      return raw ? (JSON.parse(raw) as string[]) : ["hc-calendar", "hc-auto"];
    } catch {
      return ["hc-calendar", "hc-auto"];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CORP_CHECKS, JSON.stringify(checks));
    } catch {
      // ignore
    }
  }, [checks]);

  const fleetReadyPct = useMemo(() => {
    const healthy = robots.filter((r) => r.status !== "terkendala").length;
    return Math.round((healthy / Math.max(1, robots.length)) * 100);
  }, [robots]);

  const impact = useMemo(() => {
    const participatingParents = Math.max(1, Math.round(employeeCount * 0.4));
    const focusedHoursRecovered = participatingParents * holidayWeeks * 3;
    const communityKidsSponsored = Math.max(
      2,
      Math.round(participatingParents * 0.5),
    );
    const estContinuityLiftPct = Math.min(
      18,
      Math.max(4, Math.round(4 + holidayWeeks * 1.1)),
    );
    return {
      participatingParents,
      focusedHoursRecovered,
      communityKidsSponsored,
      estContinuityLiftPct,
    };
  }, [employeeCount, holidayWeeks]);

  const selectedTier =
    PARTNERSHIP_TIERS.find((t) => t.id === selectedTierId) ||
    PARTNERSHIP_TIERS[1];

  function toggleCheck(id: string) {
    setChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-400">
            <Building2 className="h-3.5 w-3.5" />
            <span>Komunitas untuk Korporasi</span>
          </div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            Tingkatkan kinerja bisnis selama periode liburan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Bermitra dengan SantriCity Club untuk mendukung orang tua yang bekerja sepanjang masa libur sekolah, menjaga kelancaran operasional lewat kesiapan armada otonom, dan berinvestasi langsung bagi generasi kreator teknologi berikutnya.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-5 py-3.5 shrink-0">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Kesiapan Armada Periode Libur
          </p>
          <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {fleetReadyPct}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {robots.length} unit dipantau lintas hub
          </p>
        </div>
      </div>

      {/* 3 Value Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-b border-slate-200 dark:border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
        {VALUE_PILLARS.map((pillar) => (
          <div key={pillar.code} className="p-6 space-y-1.5">
            <p className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
              {pillar.code}
            </p>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {pillar.title}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {pillar.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Calculator + Readiness Checklist */}
      <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="xl:col-span-7 p-6 space-y-6">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Estimator Kinerja Liburan Korporasi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hitung perkiraan jam fokus karyawan yang terjaga dan dampak komunitas selama pekan liburan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Jumlah Karyawan
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {employeeCount} orang
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={10}
                value={employeeCount}
                onChange={(e) => setEmployeeCount(Number(e.target.value))}
                aria-label="Jumlah karyawan"
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Pekan Libur per Tahun
                </span>
                <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {holidayWeeks} minggu
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                value={holidayWeeks}
                onChange={(e) => setHolidayWeeks(Number(e.target.value))}
                aria-label="Pekan libur per tahun"
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Orang Tua Terbantu
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {impact.participatingParents}
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Jam Fokus / Tahun
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                {impact.focusedHoursRecovered}
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Stabilitas Operasi
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                +{impact.estContinuityLiftPct}%
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Beasiswa Pelajar
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {impact.communityKidsSponsored}
              </p>
            </div>
          </div>

          {/* Partnership Tiers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PARTNERSHIP_TIERS.map((tier) => {
              const selected = tier.id === selectedTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`rounded-xl border p-4 text-left flex flex-col justify-between gap-3 transition-colors ${
                    selected
                      ? "border-blue-600 bg-blue-50/55 dark:border-blue-500 dark:bg-blue-950/30"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {tier.name}
                    </p>
                    <p className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">
                      {tier.fit}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                      {tier.summary}
                    </p>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 list-disc pl-3.5">
                    {tier.includes.map((inc) => (
                      <li key={inc}>{inc}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Holiday Readiness Checklist & Action */}
        <div className="xl:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Daftar Periksa Kesiapan Liburan
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Empat langkah menyiapkan tim dan sistem armada sebelum puncak liburan.
                </p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {checks.length}/{HOLIDAY_CHECKLIST.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {HOLIDAY_CHECKLIST.map((item) => {
                const done = checks.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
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
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <button
                type="button"
                onClick={() => onNavigate("overview")}
                className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Armada & Laporan Audit
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("sdgs")}
                className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Lihat Dampak SDGs
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onConsult(
                `Susun draf proposal kemitraan korporasi ringkas untuk paket "${selectedTier.name}" guna meningkatkan kinerja bisnis selama periode liburan: ${employeeCount} karyawan, ${holidayWeeks} minggu libur/tahun, sekitar ${impact.focusedHoursRecovered} jam fokus orang tua terjaga per tahun, dan ${impact.communityKidsSponsored} pelajar lokal terbantu beasiswa. Kesiapan armada saat ini ${fleetReadyPct}%.`,
              )
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-xs font-medium text-white transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Susun proposal korporasi dengan AI
          </button>
        </div>
      </div>
    </section>
  );
}
