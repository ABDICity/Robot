import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

interface AuditReportMenuProps {
  onDownloadCsv: () => void;
  onDownloadPdf: () => void;
  onDownloadJson: () => void;
  label?: string;
}

export function AuditReportMenu({
  onDownloadCsv,
  onDownloadPdf,
  onDownloadJson,
  label = "Unduh Laporan",
}: AuditReportMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
        <span>{label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-30 py-1.5"
        >
          <p className="px-3.5 py-1.5 text-[11px] font-medium text-slate-400">
            Audit Operasional Harian
          </p>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDownloadPdf();
            }}
            className="w-full px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <FileText className="h-4 w-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Laporan Ringkasan PDF
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Siap arsip & tanda tangan audit harian
              </p>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDownloadCsv();
            }}
            className="w-full px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Data Audit Lengkap CSV
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Kompatibel Excel, KPI, zona & log
              </p>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDownloadJson();
            }}
            className="w-full px-3.5 py-2.5 text-left flex items-start gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <FileJson className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Metrik Telemetri JSON
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Statistik p90, deret waktu & unit
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
