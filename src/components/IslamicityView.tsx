import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  MessageSquare,
  Square,
} from "lucide-react";
import { MEDIA_ASSETS } from "../lib/fleetData";
import type { NavView, RobotUnit } from "../types/fleet";

interface IslamicityViewProps {
  robots: RobotUnit[];
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

const STORAGE_KEY_ISLAMICITY = "kinetika_islamicity_checks_v1";

const MAQASHID_PILLARS = [
  {
    id: "din",
    code: "01",
    arabic: "Hifzh al-Din",
    title: "Menjaga Agama & Nilai Etika",
    principle:
      "Teknologi tunduk pada adab dan nilai ibadah, tidak mengganggu kekhusyukan, serta menjunjung kejujuran informasi.",
    implementation:
      "Mode hening dan jeda layanan otomatis saat waktu shalat di area publik, sapaan sopan bernuansa lokal, serta transparansi klaim kemampuan robot.",
    metricHint: "Kebijakan jeda ibadah & adab komunikasi aktif",
  },
  {
    id: "nafs",
    code: "02",
    arabic: "Hifzh al-Nafs",
    title: "Menjaga Jiwa & Keselamatan",
    principle:
      "Keselamatan manusia menjadi prioritas mutlak di atas kecepatan distribusi maupun target produksi.",
    implementation:
      "Tombol berhenti darurat fisik (E-Stop), deteksi rintangan lokal di tepi (edge AI), pembatasan kecepatan di koridor ramai, serta peringatan audio dini saat suhu motor atau risiko melonjak.",
    metricHint: "Pengawasan keselamatan LiDAR & termal real-time",
  },
  {
    id: "aql",
    code: "03",
    arabic: "Hifzh al-'Aql",
    title: "Menjaga Akal & Kemajuan Ilmu",
    principle:
      "Robotika dibangun untuk memperluas ilmu, literasi teknologi, dan kemandirian riset umat—bukan membodohi atau menimbulkan ketergantungan buta.",
    implementation:
      "Dokumentasi arsitektur modular yang mudah dipelajari kampus-industri, analitik prediktif transparan, serta asisten AI yang menjelaskan alasan di balik rekomendasi mitigasi.",
    metricHint: "Transparansi akar penyebab pada setiap prediksi AI",
  },
  {
    id: "nasl",
    code: "04",
    arabic: "Hifzh al-Nasl & Bi'ah",
    title: "Menjaga Generasi & Kelestarian Alam",
    principle:
      "Menjaga amanah bumi (mizan) bagi generasi mendatang melalui energi bersih, pertanian presisi, dan pengurangan limbah.",
    implementation:
      "Armada elektrik rendah emisi di gudang dan last-mile, penyemprotan titik berbasis AI pada Rover Agritech guna menekan pestisida, serta pencegahan kerusakan rantai dingin.",
    metricHint: "Terhubung langsung dengan indikator Dampak SDGs",
  },
  {
    id: "mal",
    code: "05",
    arabic: "Hifzh al-Mal",
    title: "Menjaga Harta & Keadilan Ekonomi",
    principle:
      "Mengurangi pemborosan (israf), memperluas akses manfaat bagi UMKM, serta menjaga keadilan distribusi pangan dan kebutuhan pokok.",
    implementation:
      "Komponen modular lokal yang terjangkau perawatannya, optimalisasi rute untuk menekan konsumsi kWh, serta dukungan unit pendamping UMKM dan kios higienis.",
    metricHint: "Efisiensi biaya energi, suku cadang, dan distribusi",
  },
];

const MECHANISM_STAGES = [
  {
    step: "01",
    name: "Amanah & Penginderaan (Edge)",
    detail:
      "Unit membaca lingkungan secara lokal melalui sensor jarak, kamera, suhu motor, dan status baterai. Keputusan keselamatan dasar tetap berjalan meski koneksi cloud melemah.",
  },
  {
    step: "02",
    name: "Musyawarah Digital (Cloud & AI)",
    detail:
      "Telemetri dihimpun ke Kinetika Cloud untuk memetakan kepadatan koridor, memperkirakan potensi gangguan dini, dan menyajikan saran mitigasi yang transparan bagi operator manusia.",
  },
  {
    step: "03",
    name: "Khidmat & Fail-Safe (Eksekusi)",
    detail:
      "Operator tetap memegang kendali akhir. Setiap perintah—pengalihan rute, pendinginan, atau pengisian daya—dijalankan dengan batas aman dan mekanisme berhenti darurat (E-Stop).",
  },
  {
    step: "04",
    name: "Muhasabah & Perbaikan (Audit)",
    detail:
      "Riwayat tugas, insiden, dan penghematan energi dievaluasi berkala untuk menyempurnakan keadilan layanan, efisiensi sumber daya, serta keandalan generasi robot berikutnya.",
  },
];

const DEVELOPMENT_ROADMAP = [
  {
    phase: "Tahap 1 · Skala Komunitas & UMKM",
    focus: "Kemanfaatan Harian di Ruang Terkendali",
    items: [
      "Robot Barista / Kios minuman halal dengan standar sanitasi harian yang terukur.",
      "Table Runner UMKM ramah pengunjung di kedai, ruang publik, atau fasilitas pendidikan.",
      "Mode hening dan penghentian sementara terintegrasi jadwal shalat setempat.",
    ],
  },
  {
    phase: "Tahap 2 · Ekosistem Pangan & Pesantren/Desa",
    focus: "Kemandirian Pangan & Distribusi Berkeadilan",
    items: [
      "Rover Agritech pemantau hama dan irigasi mikro untuk lahan hortikultura lokal.",
      "Kurir roda mikro logistik bahan pokok dengan baterai tukar cepat dan daya surya.",
      "Pelatihan teknisi muda setempat untuk perakitan dan perawatan komponen modular.",
    ],
  },
  {
    phase: "Tahap 3 · Infrastruktur Peradaban (Baldatun Thoyyibatun)",
    focus: "Ekonomi Berkah, Rendah Emisi & Berdaulat",
    items: [
      "Orkestrasi armada gudang dan pelabuhan nasional elektrik terintegrasi cloud.",
      "Audit etika AI terbuka, perlindungan privasi warga, dan transparansi dampak lingkungan.",
      "Kemandirian rantai pasok robotika dalam negeri yang kompetitif dan penuh keberkahan.",
    ],
  },
];

const GOVERNANCE_CHECKLIST = [
  {
    id: "prayer-pause",
    title: "Mode hening & jeda operasional otomatis saat waktu shalat",
    desc: "Menghormati suasana ibadah di area masjid, sekolah, fasilitas umum, dan komunitas.",
  },
  {
    id: "halal-hygiene",
    title: "Standar sanitasi & bahan pangan halal pada unit F&B",
    desc: "Pemakaian selang/pompa food-grade dan jadwal pembersihan harian wajib untuk Robot Barista Kios.",
  },
  {
    id: "estop-safety",
    title: "Tombol berhenti darurat (E-Stop) & pembatasan kecepatan",
    desc: "Seluruh unit publik dibekali pemutus daya fisik serta sensor hindar tabrakan lokal.",
  },
  {
    id: "privacy-data",
    title: "Etika privasi visual & tidak merekam wajah tanpa izin",
    desc: "Pemrosesan kamera difokuskan pada navigasi, daun tanaman, atau objek kerja—bukan pelacakan pribadi.",
  },
  {
    id: "local-repair",
    title: "Kemudahan servis lokal & komponen modular terjangkau",
    desc: "Mengutamakan suku cadang tersedia di Indonesia guna mencegah limbah elektronik dan ketergantungan impor.",
  },
  {
    id: "audit-muhasabah",
    title: "Audit dampak energi, emisi, dan manfaat sosial berkala",
    desc: "Evaluasi rutin menggunakan dasbor Dampak SDGs dan riwayat mitigasi Kinetika Cloud.",
  },
];

export function IslamicityView({
  robots,
  onNavigate,
  onConsult,
}: IslamicityViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const [activePillarId, setActivePillarId] = useState<string>("din");
  const [checks, setChecks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ISLAMICITY);
      return raw
        ? (JSON.parse(raw) as string[])
        : ["estop-safety", "privacy-data", "audit-muhasabah"];
    } catch {
      return ["estop-safety", "privacy-data", "audit-muhasabah"];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ISLAMICITY, JSON.stringify(checks));
    } catch {
      // ignore
    }
  }, [checks]);

  const activePillar =
    MAQASHID_PILLARS.find((p) => p.id === activePillarId) || MAQASHID_PILLARS[0];

  const liveStats = useMemo(() => {
    const avgLidar = Math.round(
      robots.reduce((acc, r) => acc + r.lidarConfidence, 0) /
        Math.max(1, robots.length),
    );
    const localConceptUnits = robots.filter(
      (r) =>
        r.type === "Robot Barista Kios" ||
        r.type === "Table Runner UMKM" ||
        r.type === "Rover Agritech",
    ).length;
    const safeUnits = robots.filter((r) => r.status !== "terkendala").length;
    return { avgLidar, localConceptUnits, safeUnits };
  }, [robots]);

  function toggleCheck(id: string) {
    setChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-8">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[260px] flex items-end">
        {!heroFailed ? (
          <img
            src={MEDIA_ASSETS.islamicityHub}
            alt="Kawasan hijau modern dengan arsitektur geometris Islam dan robot layanan otonom"
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-3xl space-y-3">
          <p className="text-xs font-medium text-emerald-300 tracking-wide">
            Kerangka Etika & Peradaban · Kinetika Cloud
          </p>
          <h1
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white leading-tight"
            style={{ textWrap: "balance" }}
          >
            Robotika Islamicity Kaffah menuju Baldatun Thoyyibatun wa Rabbun Ghofur
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
            Memadukan kecerdasan otonom, efisiensi logistik, dan prinsip Maqashid Syariah agar teknologi hadir sebagai sarana khidmat, keadilan ekonomi, keselamatan jiwa, serta kelestarian bumi yang penuh keberkahan.
          </p>
        </div>
      </section>

      {/* Live Alignment Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unit Dalam Kondisi Aman
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {liveStats.safeUnits}
            <span className="text-sm font-normal text-slate-400">
              /{robots.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Hifzh al-Nafs · Keselamatan operasi
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rata-rata Presisi Sensor
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {liveStats.avgLidar}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Mitigasi risiko tabrakan dini
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unit Khidmat Lokal Aktif
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {liveStats.localConceptUnits}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Barista · Table Runner · Agritech
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kepatuhan Tata Kelola
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {checks.length}
            <span className="text-sm font-normal text-slate-400">
              /{GOVERNANCE_CHECKLIST.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Prinsip Islamicity diterapkan
          </p>
        </div>
      </div>

      {/* Hakikat, Peranan & Fungsi */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            01. Hakikat
          </p>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Wasilah Amanah, Bukan Pengganti Manusia
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Dalam paradigma Islamicity kaffah, robot dan kecerdasan buatan adalah alat bantu (<em>wasilah</em>) yang tunduk pada akal budi dan pertanggungjawaban moral manusia—memuliakan martabat pekerja, bukan mereduksi nilai kemanusiaan.
          </p>
        </article>

        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            02. Peranan
          </p>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Penguat Ekosistem Keadilan & Keberlanjutan
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Berperan mempercepat rantai pasok pangan yang jujur dan minim limbah, mendampingi UMKM lokal agar berdaya saing, melindungi petani melalui pemantauan lahan presisi, serta menjaga ruang publik tetap bersih dan ramah.
          </p>
        </article>

        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            03. Fungsi Operasional
          </p>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Pelayanan Presisi, Aman & Hemat Daya
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Menjalankan tugas berat berulang, pengantaran terjadwal, pemantauan tanaman, serta deteksi dini gangguan teknis secara elektrik—mengurangi kecelakaan kerja, pemborosan energi (<em>israf</em>), dan emisi karbon.
          </p>
        </article>
      </div>

      {/* Prinsip Maqashid Syariah Interactive Tabs */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Prinsip Dasar (Maqashid Syariah dalam Robotika)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pilih setiap pilar untuk meninjau penerjemahannya ke dalam arsitektur Kinetika Cloud.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 divide-y divide-slate-100 dark:divide-slate-800 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            {MAQASHID_PILLARS.map((pillar) => {
              const selected = pillar.id === activePillarId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`w-full text-left px-6 py-4 flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                      {pillar.code} · {pillar.arabic}
                    </p>
                    <p
                      className={`text-sm font-medium mt-0.5 ${
                        selected
                          ? "text-slate-950 dark:text-white"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {pillar.title}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${
                      selected
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-300 dark:text-slate-700"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  Pilar {activePillar.code} · {activePillar.arabic}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {activePillar.title}
                </h3>
              </div>

              <div className="space-y-3 text-sm leading-relaxed">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Landasan Prinsip
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    {activePillar.principle}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Wujud Implementasi pada Kinetika Cloud
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    {activePillar.implementation}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activePillar.metricHint}
              </span>
              <button
                type="button"
                onClick={() =>
                  onConsult(
                    `Jelaskan secara praktis bagaimana menerapkan pilar ${activePillar.arabic} (${activePillar.title}) dalam desain perangkat keras, perangkat lunak edge-AI, dan SOP harian armada Kinetika Cloud.`,
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Diskusikan dengan Asisten
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mekanisme Kerja 4 Tahap */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Mekanisme Kerja Terkendali
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Siklus amanah dari penginderaan lokal di lapangan hingga evaluasi keberlanjutan di cloud.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {MECHANISM_STAGES.map((stage) => (
            <div key={stage.step} className="p-5 space-y-2">
              <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Tahap {stage.step}
              </p>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {stage.name}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {stage.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Peta Jalan Pengembangan & Checklist Tata Kelola */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Penerapan & Peta Jalan Pengembangan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Langkah bertahap dari unit komunitas hingga ekosistem kota berkelanjutan.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => onNavigate("blueprints")}
                className="font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Konsep Lokal
              </button>
              <button
                type="button"
                onClick={() => onNavigate("sdgs")}
                className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Dampak SDGs
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {DEVELOPMENT_ROADMAP.map((stage) => (
              <div key={stage.phase} className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {stage.phase}
                  </h3>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {stage.focus}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4 leading-relaxed">
                  {stage.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Daftar Periksa Tata Kelola
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standar kesiapan etika & operasional lapangan.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {checks.length}/{GOVERNANCE_CHECKLIST.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {GOVERNANCE_CHECKLIST.map((item) => {
              const active = checks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className="w-full text-left px-5 py-3.5 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {active ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                onConsult(
                  `Susun rencana pengembangan bertahap robot Kinetika Cloud berbasis nilai Islamicity Kaffah (Maqashid Syariah) menuju Baldatun Thoyyibatun wa Rabbun Ghofur berdasarkan kondisi armada saat ini (${robots.length} unit, ${liveStats.localConceptUnits} unit khidmat lokal, dan ${checks.length}/${GOVERNANCE_CHECKLIST.length} daftar periksa tata kelola terpenuhi).`,
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 px-4 py-2.5 text-xs font-medium text-white transition-colors"
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              Susun Roadmap Islamicity Bersama AI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
