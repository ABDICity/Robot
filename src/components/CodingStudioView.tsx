import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Copy,
  Download,
  FilePlus2,
  Loader2,
  Play,
  RotateCw,
  Save,
  Sparkles,
  Square,
  Terminal,
  Trash2,
  Upload,
} from "lucide-react";
import {
  executeDiyScript,
  STARTER_SCRIPTS,
  type ConsoleEntry,
  type DiyScript,
  type ScriptCommandAction,
  type ScriptLanguage,
} from "../lib/codingTemplates";
import type { RobotUnit, SpatialZone } from "../types/fleet";

interface CodingStudioViewProps {
  robots: RobotUnit[];
  zones: SpatialZone[];
  onExecuteActions: (
    actions: ScriptCommandAction[],
    scriptName: string,
  ) => void;
}

const STORAGE_KEY_SCRIPTS = "kinetika_diy_scripts_v1";

const LANGUAGE_LABELS: Record<ScriptLanguage, string> = {
  javascript: "JavaScript (Live)",
  json: "JSON Rule",
  micropython: "MicroPython (ESP32)",
};

const LANGUAGE_EXT: Record<ScriptLanguage, string> = {
  javascript: "js",
  json: "json",
  micropython: "py",
};

const API_SNIPPETS: Array<{ label: string; desc: string; snippet: string }> = [
  {
    label: "Loop unit aktif",
    desc: "Iterasi seluruh unit armada",
    snippet: `for (const unit of robots) {\n  log(\`\${unit.name}: baterai \${unit.battery}%, suhu \${unit.motorTempC}°C\`);\n}`,
  },
  {
    label: "command(id, aksi)",
    desc: "charge | reroute | calibrate | toggle_standby",
    snippet: `command("${"KR-B01"}", "charge");`,
  },
  {
    label: "alert(pesan, level)",
    desc: "Tampilkan notifikasi & bunyi audio kustom",
    snippet: `alert("Perlu pengecekan suhu motor!", "waspada");`,
  },
  {
    label: "createMission({...})",
    desc: "Buat misi logistik otomatis",
    snippet: `createMission({\n  title: "Pengiriman darurat suku cadang",\n  robotId: robots[0].id,\n  origin: "Zona A",\n  destination: "Zona C",\n  priority: "tinggi",\n});`,
  },
  {
    label: "Cek kepadatan zona",
    desc: "Akses tingkat kemacetan tiap zona",
    snippet: `const macet = zones.filter((z) => z.congestionLevel >= 65);\nlog(\`Zona padat: \${macet.length}\`);`,
  },
];

function loadSavedScripts(): DiyScript[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCRIPTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DiyScript[]) : [];
  } catch {
    return [];
  }
}

export function CodingStudioView({
  robots,
  zones,
  onExecuteActions,
}: CodingStudioViewProps) {
  const [savedScripts, setSavedScripts] = useState<DiyScript[]>(() =>
    loadSavedScripts(),
  );
  const [activeId, setActiveId] = useState<string>(STARTER_SCRIPTS[0].id);
  const [draftName, setDraftName] = useState<string>(STARTER_SCRIPTS[0].name);
  const [draftLanguage, setDraftLanguage] = useState<ScriptLanguage>(
    STARTER_SCRIPTS[0].language,
  );
  const [draftCode, setDraftCode] = useState<string>(STARTER_SCRIPTS[0].code);
  const [dirty, setDirty] = useState(false);

  const [rightTab, setRightTab] = useState<"console" | "api" | "ai">("console");
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([
    {
      id: "init-1",
      time: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      level: "info",
      text: "Studio Coding It Yourself siap. Pilih template atau tulis skrip Anda, lalu klik Simulasi atau Jalankan Langsung.",
    },
  ]);
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const [autoRun, setAutoRun] = useState(false);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    code: string;
    explanation: string;
    safetyNote: string;
  } | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const liveStateRef = useRef({ robots, zones, draftCode, draftLanguage, draftName });
  liveStateRef.current = { robots, zones, draftCode, draftLanguage, draftName };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCRIPTS, JSON.stringify(savedScripts));
    } catch {
      // ignore storage quota errors
    }
  }, [savedScripts]);

  const allScripts = useMemo(
    () => [...savedScripts, ...STARTER_SCRIPTS],
    [savedScripts],
  );

  const activeIsSaved = savedScripts.some((s) => s.id === activeId);
  const lineCount = Math.max(1, draftCode.split("\n").length);

  function selectScript(script: DiyScript) {
    setActiveId(script.id);
    setDraftName(script.name);
    setDraftLanguage(script.language);
    setDraftCode(script.code);
    setDirty(false);
    setAutoRun(false);
  }

  function handleNewScript() {
    const id = `diy-${Date.now()}`;
    const next: DiyScript = {
      id,
      name: `Skrip Kustom ${savedScripts.length + 1}`,
      description: "Skrip otomasi kustom buatan operator.",
      language: "javascript",
      code: `// Skrip Kustom Kinetika Cloud\nlog(\`Total unit aktif: \${stats.active}/\${stats.total}\`);\n\nfor (const unit of robots) {\n  if (unit.battery < 40) {\n    log(\`Perlu perhatian: \${unit.name} (\${unit.battery}%)\`);\n  }\n}`,
      updatedAt: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setSavedScripts((prev) => [next, ...prev]);
    selectScript(next);
  }

  function handleSaveScript() {
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (activeIsSaved) {
      setSavedScripts((prev) =>
        prev.map((s) =>
          s.id === activeId
            ? {
                ...s,
                name: draftName.trim() || "Skrip Tanpa Nama",
                language: draftLanguage,
                code: draftCode,
                updatedAt: nowLabel,
              }
            : s,
        ),
      );
    } else {
      const id = `diy-${Date.now()}`;
      const cloned: DiyScript = {
        id,
        name: draftName.trim() || "Salinan Template",
        description: "Disimpan dari template Coding It Yourself.",
        language: draftLanguage,
        code: draftCode,
        updatedAt: nowLabel,
      };
      setSavedScripts((prev) => [cloned, ...prev]);
      setActiveId(id);
    }
    setDirty(false);
    setConsoleLogs((prev) => [
      {
        id: `save-${Date.now()}`,
        time: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        level: "success",
        text: `Skrip "${draftName.trim() || "Tanpa Nama"}" berhasil disimpan di perangkat.`,
      },
      ...prev.slice(0, 80),
    ]);
  }

  function handleDeleteActive() {
    if (!activeIsSaved) return;
    const nextSaved = savedScripts.filter((s) => s.id !== activeId);
    setSavedScripts(nextSaved);
    selectScript(nextSaved[0] || STARTER_SCRIPTS[0]);
  }

  function handleDownloadScript() {
    const ext = LANGUAGE_EXT[draftLanguage];
    const safeFile =
      (draftName || "kinetika-script")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-|-$/g, "") || "kinetika-script";
    const blob = new Blob([draftCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeFile}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const lower = file.name.toLowerCase();
      const lang: ScriptLanguage = lower.endsWith(".py")
        ? "micropython"
        : lower.endsWith(".json")
          ? "json"
          : "javascript";
      const id = `diy-${Date.now()}`;
      const imported: DiyScript = {
        id,
        name: file.name.replace(/\.(js|py|json|txt)$/i, ""),
        description: `Diimpor dari ${file.name}`,
        language: lang,
        code: content,
        updatedAt: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setSavedScripts((prev) => [imported, ...prev]);
      selectScript(imported);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function runScript(dryRun: boolean) {
    const {
      robots: curRobots,
      zones: curZones,
      draftCode: curCode,
      draftLanguage: curLang,
      draftName: curName,
    } = liveStateRef.current;

    const result = executeDiyScript(
      curLang,
      curCode,
      curRobots,
      curZones,
      dryRun,
    );
    setLastDurationMs(result.durationMs);
    setRightTab("console");
    setConsoleLogs((prev) => [
      ...result.logs,
      ...prev.slice(0, 60),
    ]);

    if (!dryRun && !result.error && result.actions.length > 0) {
      onExecuteActions(result.actions, curName || "Skrip Kustom");
    }
  }

  // Optional live auto-run loop (every 6 seconds when enabled)
  useEffect(() => {
    if (!autoRun || draftLanguage === "micropython") return;
    const id = window.setInterval(() => {
      runScript(false);
    }, 6000);
    return () => window.clearInterval(id);
  }, [autoRun, draftLanguage]);

  function handleEditorKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      runScript(true);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next =
        draftCode.slice(0, start) + "  " + draftCode.slice(end);
      setDraftCode(next);
      setDirty(true);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  }

  function insertSnippet(snippet: string) {
    setDraftCode((prev) => `${prev.trimEnd()}\n\n${snippet}\n`);
    setDirty(true);
    editorRef.current?.focus();
  }

  async function handleAiAssist(mode: "generate" | "explain") {
    const promptText =
      aiPrompt.trim() ||
      (mode === "explain"
        ? "Jelaskan cara kerja skrip ini secara ringkas."
        : "");
    if (!promptText) return;

    setAiLoading(true);
    setAiError(null);
    setRightTab("ai");

    try {
      const res = await fetch("/api/ai/code-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          language: draftLanguage,
          currentCode: draftCode,
          mode,
          fleetSample: {
            total: robots.length,
            sampleUnits: robots.slice(0, 6).map((r) => ({
              id: r.id,
              name: r.name,
              type: r.type,
              status: r.status,
              battery: Math.round(r.battery),
              motorTempC: r.motorTempC,
              riskScore: r.riskScore,
            })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghubungi Copilot AI.");
      }
      setAiResult({
        code: typeof data.code === "string" ? data.code : "",
        explanation: data.explanation || "",
        safetyNote: data.safetyNote || "",
      });
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Gagal memproses permintaan AI.",
      );
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Coding It Yourself
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tulis, uji simulasi, dan jalankan logika otomasi robot Anda langsung terhadap telemetri armada Kinetika Cloud—atau unduh firmware MicroPython untuk perangkat lokal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.py,.json,.txt"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            Impor
          </button>
          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh .{LANGUAGE_EXT[draftLanguage]}
          </button>
          <button
            type="button"
            onClick={handleNewScript}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Skrip Baru
          </button>
        </div>
      </div>

      {/* Main IDE Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Library & Templates */}
        <aside className="xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Pustaka Skrip
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {allScripts.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
            {savedScripts.length > 0 && (
              <div className="px-4 py-2 text-[11px] font-medium text-slate-400 bg-slate-50/70 dark:bg-slate-800/30">
                Tersimpan di Perangkat
              </div>
            )}
            {savedScripts.map((script) => {
              const selected = script.id === activeId;
              return (
                <button
                  key={script.id}
                  type="button"
                  onClick={() => selectScript(script)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selected
                      ? "bg-blue-50/80 dark:bg-blue-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {script.name}
                    </span>
                    <span className="font-mono text-[10px] text-blue-700 dark:text-blue-400 uppercase shrink-0">
                      {LANGUAGE_EXT[script.language]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    Diperbarui {script.updatedAt}
                  </p>
                </button>
              );
            })}

            <div className="px-4 py-2 text-[11px] font-medium text-slate-400 bg-slate-50/70 dark:bg-slate-800/30">
              Template Siap Pakai
            </div>
            {STARTER_SCRIPTS.map((script) => {
              const selected = script.id === activeId;
              return (
                <button
                  key={script.id}
                  type="button"
                  onClick={() => selectScript(script)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selected
                      ? "bg-blue-50/80 dark:bg-blue-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {script.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 uppercase shrink-0">
                      {LANGUAGE_EXT[script.language]}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                    {script.description}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Editor */}
        <section className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          {/* Editor Toolbar */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setDirty(true);
                }}
                aria-label="Nama skrip"
                className="flex-1 min-w-[160px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <select
                value={draftLanguage}
                onChange={(e) => {
                  setDraftLanguage(e.target.value as ScriptLanguage);
                  setAutoRun(false);
                  setDirty(true);
                }}
                aria-label="Bahasa skrip"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {(Object.keys(LANGUAGE_LABELS) as ScriptLanguage[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => runScript(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                  Simulasi
                </button>
                {draftLanguage !== "micropython" && (
                  <button
                    type="button"
                    onClick={() => runScript(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-3 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Jalankan Langsung
                  </button>
                )}
                {draftLanguage !== "micropython" && (
                  <button
                    type="button"
                    onClick={() => setAutoRun((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      autoRun
                        ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {autoRun ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        Stop Loop
                      </>
                    ) : (
                      <>
                        <RotateCw className="h-3 w-3" />
                        Auto 6 dtk
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveScript}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  title="Simpan ke perangkat"
                >
                  <Save className="h-3.5 w-3.5" />
                  {dirty ? "Simpan*" : "Simpan"}
                </button>
                {activeIsSaved && (
                  <button
                    type="button"
                    onClick={handleDeleteActive}
                    aria-label="Hapus skrip"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Code Surface with Line Numbers */}
          <div className="relative flex bg-slate-950 text-slate-100 font-mono text-xs leading-6 min-h-[420px] max-h-[540px] overflow-auto">
            <div
              aria-hidden="true"
              className="select-none py-4 pl-3 pr-3 text-right text-slate-500 border-r border-slate-800/90 tabular-nums shrink-0"
            >
              {Array.from({ length: lineCount }).map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              ref={editorRef}
              value={draftCode}
              onChange={(e) => {
                setDraftCode(e.target.value);
                setDirty(true);
              }}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              aria-label="Editor kode robot"
              className="flex-1 w-full bg-transparent p-4 text-slate-100 focus:outline-none resize-none whitespace-pre font-mono text-xs leading-6"
              rows={Math.max(17, lineCount + 1)}
            />
          </div>

          <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {lineCount} baris · {robots.length} unit tersedia
            </span>
            <span>Ctrl+Enter untuk Simulasi</span>
          </div>
        </section>

        {/* Right Panel: Console / API Docs / AI Copilot */}
        <section className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[520px]">
          <div className="flex items-center border-b border-slate-200 dark:border-slate-800 px-2 pt-2 gap-1">
            {(
              [
                { id: "console", label: "Konsol", icon: Terminal },
                { id: "api", label: "API", icon: BookOpen },
                { id: "ai", label: "AI Copilot", icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRightTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "border-blue-700 text-blue-700 dark:border-blue-400 dark:text-blue-400"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {rightTab === "console" && (
            <div className="flex-1 flex flex-col">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">
                  {lastDurationMs !== null
                    ? `Eksekusi terakhir: ${lastDurationMs} ms`
                    : "Belum dijalankan"}
                </span>
                <button
                  type="button"
                  onClick={() => setConsoleLogs([])}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  Bersihkan
                </button>
              </div>
              <div className="flex-1 p-4 space-y-2 font-mono text-[11px] leading-relaxed max-h-[460px] overflow-y-auto bg-slate-50/50 dark:bg-slate-950/40">
                {consoleLogs.length === 0 ? (
                  <p className="text-slate-400">
                    Konsol kosong. Klik Simulasi atau Jalankan Langsung untuk melihat output.
                  </p>
                ) : (
                  consoleLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-2 border-b border-slate-100 dark:border-slate-800/70 pb-1.5"
                    >
                      <span className="text-slate-400 shrink-0 tabular-nums">
                        {entry.time}
                      </span>
                      <span
                        className={`break-words ${
                          entry.level === "error"
                            ? "text-rose-700 dark:text-rose-400"
                            : entry.level === "warn"
                              ? "text-amber-700 dark:text-amber-400"
                              : entry.level === "action"
                                ? "text-blue-700 dark:text-blue-400"
                                : entry.level === "success"
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {entry.text}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {rightTab === "api" && (
            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[480px]">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Pada mode <strong className="text-slate-800 dark:text-slate-200">JavaScript (Live)</strong>, skrip dapat membaca telemetri terbaru dan memanggil fungsi berikut dengan aman. Klik salah satu cuplikan untuk menyisipkan ke editor.
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {API_SNIPPETS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => insertSnippet(item.snippet)}
                    className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {item.label}
                      </code>
                      <span className="text-[10px] text-slate-400">
                        Sisipkan
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {rightTab === "ai" && (
            <div className="flex-1 p-4 flex flex-col gap-3 overflow-y-auto max-h-[480px]">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Minta AI membuat skrip {LANGUAGE_LABELS[draftLanguage]} atau menjelaskan kode yang sedang dibuka.
              </p>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={3}
                placeholder="Contoh: Buatkan skrip untuk mengirim misi pengantaran saat ada zona dengan kemacetan rendah dan baterai > 70%."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={aiLoading || !aiPrompt.trim()}
                  onClick={() => void handleAiAssist("generate")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 px-3 py-2 text-xs font-medium text-white transition-colors"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Buat / Ubah Kode
                </button>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleAiAssist("explain")}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  Jelaskan
                </button>
              </div>

              {aiError && (
                <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-300">
                  {aiError}
                </div>
              )}

              {aiResult && (
                <div className="space-y-3 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-50/70 dark:bg-slate-950/50">
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {aiResult.explanation}
                  </p>
                  {aiResult.safetyNote && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300">
                      Catatan keselamatan: {aiResult.safetyNote}
                    </p>
                  )}
                  {aiResult.code && (
                    <div className="space-y-2">
                      <pre className="rounded-md bg-slate-950 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto max-h-48">
                        {aiResult.code}
                      </pre>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDraftCode(aiResult.code);
                            setDirty(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 dark:bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                        >
                          Terapkan ke Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(aiResult.code);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200"
                        >
                          <Copy className="h-3 w-3" />
                          Salin
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
