import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "firebase/auth";
import {
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Code2,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageSquare,
  Presentation,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Video,
} from "lucide-react";
import {
  DEFAULT_DAI_FOLDER_ID,
  clearCachedDriveToken,
  initDriveAuth,
  signInWithGoogleDrive,
  signOutDrive,
} from "../lib/driveAuth";
import type { NavView } from "../types/fleet";

interface DaiCurriculumViewProps {
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  description?: string;
}

interface FolderCrumb {
  id: string;
  name: string;
}

type TypeFilter = "semua" | "folder" | "dokumen" | "pdf" | "sheet_slide" | "lainnya";

const FOLDER_MIME = "application/vnd.google-apps.folder";
const DOC_MIME = "application/vnd.google-apps.document";
const SHEET_MIME = "application/vnd.google-apps.spreadsheet";
const SLIDE_MIME = "application/vnd.google-apps.presentation";
const PDF_MIME = "application/pdf";

const DEFAULT_FOLDER_URL = `https://drive.google.com/drive/folders/${DEFAULT_DAI_FOLDER_ID}`;

function extractFolderId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];
  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) return trimmed;
  return null;
}

function formatBytes(sizeStr?: string): string {
  if (!sizeStr) return "—";
  const bytes = Number(sizeStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDateId(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function getFileTypeLabel(mimeType: string, name: string): string {
  if (mimeType === FOLDER_MIME) return "Folder";
  if (mimeType === DOC_MIME) return "Google Docs";
  if (mimeType === SHEET_MIME) return "Google Sheets";
  if (mimeType === SLIDE_MIME) return "Google Slides";
  if (mimeType === PDF_MIME) return "PDF";
  if (mimeType.startsWith("image/")) return "Gambar";
  if (mimeType.startsWith("video/")) return "Video";
  if (/\.(py|js|ts|json|ino|cpp|c|h|md|txt|csv)$/i.test(name)) {
    const ext = name.split(".").pop()?.toUpperCase();
    return ext ? `Berkas ${ext}` : "Teks";
  }
  if (mimeType.includes("wordprocessingml")) return "DOCX";
  if (mimeType.includes("spreadsheetml")) return "XLSX";
  if (mimeType.includes("presentationml")) return "PPTX";
  return "Berkas";
}

function matchesFilter(file: DriveFileItem, filter: TypeFilter): boolean {
  if (filter === "semua") return true;
  if (filter === "folder") return file.mimeType === FOLDER_MIME;
  if (filter === "pdf") return file.mimeType === PDF_MIME;
  if (filter === "dokumen") {
    return (
      file.mimeType === DOC_MIME ||
      file.mimeType.includes("wordprocessingml") ||
      file.mimeType.startsWith("text/") ||
      /\.(md|txt|py|js|ts|json|ino)$/i.test(file.name)
    );
  }
  if (filter === "sheet_slide") {
    return (
      file.mimeType === SHEET_MIME ||
      file.mimeType === SLIDE_MIME ||
      file.mimeType.includes("spreadsheetml") ||
      file.mimeType.includes("presentationml")
    );
  }
  const isKnown =
    file.mimeType === FOLDER_MIME ||
    file.mimeType === PDF_MIME ||
    file.mimeType === DOC_MIME ||
    file.mimeType === SHEET_MIME ||
    file.mimeType === SLIDE_MIME ||
    file.mimeType.includes("wordprocessingml") ||
    file.mimeType.includes("spreadsheetml") ||
    file.mimeType.includes("presentationml") ||
    file.mimeType.startsWith("text/");
  return !isKnown;
}

function isTextPreviewable(file: DriveFileItem): boolean {
  if (
    file.mimeType === DOC_MIME ||
    file.mimeType === SLIDE_MIME ||
    file.mimeType === SHEET_MIME
  ) {
    return true;
  }
  if (
    file.mimeType.startsWith("text/") ||
    file.mimeType === "application/json" ||
    file.mimeType === "application/x-python"
  ) {
    return true;
  }
  return /\.(md|txt|csv|json|py|js|ts|ino|yaml|yml|xml)$/i.test(file.name);
}

function parseCsvPreview(raw: string, maxRows = 40): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];
    const next = raw[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && next === "\n") i++;
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
      if (rows.length >= maxRows) break;
    } else {
      currentCell += char;
    }
  }
  if (rows.length < maxRows && (currentCell.length > 0 || currentRow.length > 0)) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }
  return rows;
}

function FileIcon({ mimeType, name }: { mimeType: string; name: string }) {
  if (mimeType === FOLDER_MIME) {
    return <Folder className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 shrink-0" />;
  }
  if (mimeType === DOC_MIME || mimeType.includes("wordprocessingml")) {
    return <FileText className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 shrink-0" />;
  }
  if (mimeType === SHEET_MIME || mimeType.includes("spreadsheetml")) {
    return (
      <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
    );
  }
  if (mimeType === SLIDE_MIME || mimeType.includes("presentationml")) {
    return (
      <Presentation className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 shrink-0" />
    );
  }
  if (mimeType === PDF_MIME) {
    return <FileText className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400 shrink-0" />;
  }
  if (mimeType.startsWith("image/")) {
    return <ImageIcon className="h-4.5 w-4.5 text-cyan-600 dark:text-cyan-400 shrink-0" />;
  }
  if (mimeType.startsWith("video/")) {
    return <Video className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 shrink-0" />;
  }
  if (/\.(py|js|ts|json|ino|cpp|c|h|md|txt|csv)$/i.test(name)) {
    return <FileCode2 className="h-4.5 w-4.5 text-slate-600 dark:text-slate-300 shrink-0" />;
  }
  return <FileText className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400 shrink-0" />;
}

function GoogleLogoSvg() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

const FILTER_OPTIONS: Array<{ id: TypeFilter; label: string }> = [
  { id: "semua", label: "Semua" },
  { id: "folder", label: "Folder" },
  { id: "dokumen", label: "Dokumen" },
  { id: "pdf", label: "PDF" },
  { id: "sheet_slide", label: "Slide & Sheet" },
  { id: "lainnya", label: "Lainnya" },
];

export function DaiCurriculumView({
  onNavigate,
  onConsult,
}: DaiCurriculumViewProps) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [breadcrumbs, setBreadcrumbs] = useState<FolderCrumb[]>([
    { id: DEFAULT_DAI_FOLDER_ID, name: "Kurikulum Kinetika Cloud DAI" },
  ]);
  const [folderInput, setFolderInput] = useState(DEFAULT_DAI_FOLDER_ID);
  const [folderInputError, setFolderInputError] = useState<string | null>(null);

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("semua");

  const [selectedFile, setSelectedFile] = useState<DriveFileItem | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewCsvRows, setPreviewCsvRows] = useState<string[][] | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];
  const fetchRequestRef = useRef(0);

  const handleAuthFailure = useCallback((message?: string) => {
    clearCachedDriveToken();
    setAccessToken(null);
    setNeedsAuth(true);
    setFiles([]);
    setSelectedFile(null);
    setPreviewText(null);
    setPreviewCsvRows(null);
    if (message) setAuthError(message);
  }, []);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setAuthError(null);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return () => unsubscribe();
  }, []);

  const fetchFolderContents = useCallback(
    async (folderId: string, token: string) => {
      const reqId = ++fetchRequestRef.current;
      setLoadingFiles(true);
      setFilesError(null);
      setSelectedFile(null);
      setPreviewText(null);
      setPreviewCsvRows(null);
      setPreviewError(null);

      try {
        const query = encodeURIComponent(
          `'${folderId}' in parents and trashed = false`,
        );
        const fields = encodeURIComponent(
          "files(id,name,mimeType,size,modifiedTime,webViewLink,description)",
        );
        const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&pageSize=100&orderBy=folder,name&supportsAllDrives=true&includeItemsFromAllDrives=true`;

        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (reqId !== fetchRequestRef.current) return;

        if (res.status === 401 || res.status === 403) {
          let detail = "Sesi akses Google Drive berakhir atau izin folder ditolak.";
          try {
            const errJson = (await res.json()) as {
              error?: { message?: string };
            };
            if (errJson.error?.message) {
              detail = errJson.error.message;
            }
          } catch {
            // keep default message
          }
          if (res.status === 401) {
            handleAuthFailure(
              "Sesi Google Drive Anda telah berakhir. Silakan masuk kembali untuk memuat kurikulum.",
            );
          } else {
            setFiles([]);
            setFilesError(
              `Akses folder ditolak (${detail}). Pastikan akun Google Anda memiliki izin lihat pada folder ini, lalu coba masuk ulang.`,
            );
          }
          return;
        }

        if (!res.ok) {
          throw new Error(`Gagal memuat daftar berkas (status ${res.status}).`);
        }

        const data = (await res.json()) as { files?: DriveFileItem[] };
        setFiles(Array.isArray(data.files) ? data.files : []);
      } catch (err) {
        if (reqId !== fetchRequestRef.current) return;
        setFilesError(
          err instanceof Error
            ? err.message
            : "Tidak dapat terhubung ke Google Drive saat ini.",
        );
      } finally {
        if (reqId === fetchRequestRef.current) {
          setLoadingFiles(false);
        }
      }
    },
    [handleAuthFailure],
  );

  useEffect(() => {
    if (accessToken && !needsAuth && currentFolder?.id) {
      void fetchFolderContents(currentFolder.id, accessToken);
    }
  }, [accessToken, needsAuth, currentFolder?.id, fetchFolderContents]);

  async function handleSignIn() {
    setIsSigningIn(true);
    setAuthError(null);
    setFilesError(null);
    try {
      const { user: authedUser, accessToken: token } =
        await signInWithGoogleDrive();
      setUser(authedUser);
      setAccessToken(token);
      setNeedsAuth(false);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Gagal masuk dengan akun Google. Silakan coba kembali.",
      );
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOutDrive();
    } finally {
      setUser(null);
      setAccessToken(null);
      setNeedsAuth(true);
      setFiles([]);
      setSelectedFile(null);
      setPreviewText(null);
      setPreviewCsvRows(null);
      setFilesError(null);
      setAuthError(null);
    }
  }

  function handleOpenCustomFolder(e: React.FormEvent) {
    e.preventDefault();
    const parsedId = extractFolderId(folderInput);
    if (!parsedId) {
      setFolderInputError(
        "Masukkan tautan folder Google Drive atau ID folder yang valid.",
      );
      return;
    }
    setFolderInputError(null);
    setSearchQuery("");
    setTypeFilter("semua");
    setBreadcrumbs([
      {
        id: parsedId,
        name:
          parsedId === DEFAULT_DAI_FOLDER_ID
            ? "Kurikulum Kinetika Cloud DAI"
            : `Folder ${parsedId.slice(0, 8)}…`,
      },
    ]);
  }

  function handleResetDefaultFolder() {
    setFolderInput(DEFAULT_DAI_FOLDER_ID);
    setFolderInputError(null);
    setSearchQuery("");
    setTypeFilter("semua");
    setBreadcrumbs([
      { id: DEFAULT_DAI_FOLDER_ID, name: "Kurikulum Kinetika Cloud DAI" },
    ]);
  }

  async function handleSelectItem(file: DriveFileItem) {
    if (file.mimeType === FOLDER_MIME) {
      setSearchQuery("");
      setTypeFilter("semua");
      setBreadcrumbs((prev) => [...prev, { id: file.id, name: file.name }]);
      return;
    }

    setSelectedFile(file);
    setPreviewText(null);
    setPreviewCsvRows(null);
    setPreviewError(null);

    if (!accessToken || !isTextPreviewable(file)) {
      return;
    }

    setPreviewLoading(true);
    try {
      let url: string;
      const isSheet = file.mimeType === SHEET_MIME;
      if (file.mimeType === DOC_MIME || file.mimeType === SLIDE_MIME) {
        url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/plain`;
      } else if (isSheet) {
        url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text/csv`;
      } else {
        url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (res.status === 401) {
        handleAuthFailure(
          "Sesi Google Drive Anda telah berakhir. Silakan masuk kembali untuk membaca isi dokumen.",
        );
        return;
      }

      if (res.status === 403) {
        setPreviewError(
          "Pratinjau isi dokumen dibatasi oleh pemilik berkas. Gunakan tombol Buka di Google Drive.",
        );
        return;
      }

      if (!res.ok) {
        setPreviewError(
          `Pratinjau tidak tersedia untuk berkas ini (status ${res.status}).`,
        );
        return;
      }

      const rawText = await res.text();
      if (isSheet || /\.csv$/i.test(file.name)) {
        const rows = parseCsvPreview(rawText, 40);
        setPreviewCsvRows(rows);
        setPreviewText(rawText.slice(0, 12000));
      } else {
        setPreviewText(rawText.slice(0, 16000));
      }
    } catch {
      setPreviewError(
        "Gagal memuat pratinjau dokumen. Anda tetap dapat membukanya langsung di Google Drive.",
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  function handleConsultSelectedFile() {
    if (!selectedFile) return;
    const excerpt = previewText
      ? `\n\nCuplikan isi dokumen:\n${previewText.slice(0, 2600)}`
      : "";
    onConsult(
      `Buatkan ringkasan materi, tujuan pembelajaran, dan langkah praktik singkat bagi santri/siswa dari berkas Kurikulum Robot Kinetika Cloud DAI berjudul "${selectedFile.name}" (${getFileTypeLabel(selectedFile.mimeType, selectedFile.name)}).${excerpt}`,
    );
  }

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files.filter((f) => {
      if (!matchesFilter(f, typeFilter)) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q);
    });
  }, [files, searchQuery, typeFilter]);

  const counts = useMemo(() => {
    const folders = files.filter((f) => f.mimeType === FOLDER_MIME).length;
    const docs = files.filter((f) => f.mimeType !== FOLDER_MIME).length;
    return { total: files.length, folders, docs };
  }, [files]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400 tracking-wide">
            Kurikulum Cerdas Berdaya · Robot Kinetika Cloud DAI
          </p>
          <h1
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            Pustaka Kurikulum Terpadu Google Drive
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Akses langsung modul ajar, lembar kerja, panduan proyek, dan dokumentasi terbaik Robot Kinetika Cloud DAI dari folder resmi Google Drive tanpa berpindah aplikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={`https://drive.google.com/drive/folders/${currentFolder.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            Buka Folder Drive
          </a>

          {!needsAuth && user && (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              Putuskan Akun
            </button>
          )}
        </div>
      </section>

      {/* Main Auth-Gated Content */}
      {isCheckingAuth ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-700 dark:text-blue-400" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Memeriksa status sambungan Google Drive…
          </p>
        </div>
      ) : needsAuth ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60 flex items-center justify-center shrink-0">
                  <FolderOpen className="h-5 w-5 text-blue-700 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Hubungkan Google Drive untuk Memuat Kurikulum
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Akses baca-saja untuk menampilkan isi folder Kurikulum Kinetika Cloud DAI secara langsung.
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Masuk dengan akun Google Anda yang memiliki akses ke folder kurikulum resmi. Aplikasi hanya membaca daftar dan isi materi yang Anda pilih tanpa mengubah atau menghapus berkas apa pun.
              </p>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 px-4 py-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  Folder target bawaan
                </p>
                <p className="font-mono text-[11px] break-all text-slate-500 dark:text-slate-400">
                  {DEFAULT_FOLDER_URL}
                </p>
              </div>

              {authError && (
                <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleSignIn()}
                disabled={isSigningIn}
                className="gsi-material-button inline-flex items-center justify-center gap-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-xs transition-colors"
              >
                {isSigningIn ? (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                ) : (
                  <GoogleLogoSvg />
                )}
                <span>Masuk dengan Google</span>
              </button>

              <a
                href={DEFAULT_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                Lihat langsung di Drive
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h3 className="font-display text-base font-semibold">
                Yang Bisa Anda Lakukan Setelah Masuk
              </h3>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <span className="font-mono text-blue-700 dark:text-blue-400 font-semibold mt-0.5">
                  01
                </span>
                <p>
                  Menjelajahi subfolder, mencari modul berdasarkan judul, dan menyaring tipe berkas seperti dokumen ajar, PDF, slide, atau lembar data.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono text-blue-700 dark:text-blue-400 font-semibold mt-0.5">
                  02
                </span>
                <p>
                  Membaca pratinjau langsung dokumen teks, Google Docs, Slides, dan tabel Google Sheets di dalam dashboard Kinetika Cloud.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono text-blue-700 dark:text-blue-400 font-semibold mt-0.5">
                  03
                </span>
                <p>
                  Menekan tombol ringkasan untuk meminta Asisten AI menyusun rencana belajar santri/siswa dari materi asli yang dipilih.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate("academy")}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Akademi & Dampak
              </button>
              <button
                type="button"
                onClick={() => onNavigate("coding")}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                <Code2 className="h-3.5 w-3.5" />
                Coding It Yourself
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary KPI strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-4 sm:px-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Akun Terhubung
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {user?.displayName || user?.email || "Akun Google"}
              </p>
              {user?.email && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user.email}
                </p>
              )}
            </div>
            <div className="p-4 sm:px-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Isi Folder Saat Ini
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {counts.total}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {counts.folders} folder · {counts.docs} berkas materi
              </p>
            </div>
            <div className="p-4 sm:px-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tampilan Tersaring
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                {filteredFiles.length}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {currentFolder.name}
              </p>
            </div>
          </div>

          {/* Folder Selector & Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
            <form
              onSubmit={handleOpenCustomFolder}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="flex-1 min-w-0">
                <label htmlFor="drive-folder-input" className="sr-only">
                  Tautan atau ID Folder Google Drive
                </label>
                <input
                  id="drive-folder-input"
                  type="text"
                  value={folderInput}
                  onChange={(e) => {
                    setFolderInput(e.target.value);
                    if (folderInputError) setFolderInputError(null);
                  }}
                  placeholder="Tempel tautan folder Google Drive atau ID folder..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap"
                >
                  Muat Folder
                </button>
                {currentFolder.id !== DEFAULT_DAI_FOLDER_ID && (
                  <button
                    type="button"
                    onClick={handleResetDefaultFolder}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Bawaan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (accessToken) {
                      void fetchFolderContents(currentFolder.id, accessToken);
                    }
                  }}
                  disabled={loadingFiles}
                  aria-label="Segarkan isi folder"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 p-2 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingFiles ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
            </form>

            {folderInputError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {folderInputError}
              </p>
            )}

            {/* Breadcrumbs */}
            <nav
              aria-label="Navigasi subfolder"
              className="flex flex-wrap items-center gap-1 text-xs"
            >
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <span key={`${crumb.id}-${idx}`} className="inline-flex items-center gap-1">
                    {idx > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isLast) {
                          setBreadcrumbs((prev) => prev.slice(0, idx + 1));
                        }
                      }}
                      disabled={isLast}
                      className={`rounded px-1.5 py-0.5 transition-colors ${
                        isLast
                          ? "font-semibold text-slate-900 dark:text-slate-100 cursor-default"
                          : "text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </span>
                );
              })}
            </nav>

            {/* Search & type filter */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama modul atau berkas…"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8.5 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTypeFilter(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      typeFilter === opt.id
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Explorer Split Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* File List */}
            <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Daftar Materi & Subfolder
                </h2>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredFiles.length} item
                </span>
              </div>

              {filesError && (
                <div className="m-4 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-800 dark:text-rose-200 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{filesError}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pl-6">
                    <button
                      type="button"
                      onClick={() => void handleSignIn()}
                      className="font-medium underline hover:opacity-80"
                    >
                      Masuk Ulang dengan Google
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (accessToken) {
                          void fetchFolderContents(currentFolder.id, accessToken);
                        }
                      }}
                      className="font-medium underline hover:opacity-80"
                    >
                      Coba Lagi
                    </button>
                  </div>
                </div>
              )}

              {loadingFiles ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="px-5 py-3.5 flex items-center gap-3">
                      <div className="h-5 w-5 rounded bg-slate-200 dark:bg-slate-800 animate-pulse shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                        <div className="h-2.5 w-1/3 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredFiles.length === 0 && !filesError ? (
                <div className="p-10 text-center space-y-2">
                  <FolderOpen className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Tidak ada berkas yang ditemukan
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {files.length === 0
                      ? "Folder ini belum berisi berkas yang dapat dibaca oleh akun Anda."
                      : "Coba ubah kata kunci pencarian atau filter tipe berkas."}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[560px] overflow-y-auto">
                  {filteredFiles.map((file) => {
                    const isSelected = selectedFile?.id === file.id;
                    const isFolder = file.mimeType === FOLDER_MIME;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => void handleSelectItem(file)}
                        className={`w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                          isSelected
                            ? "bg-blue-50/75 dark:bg-blue-950/35"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="mt-0.5">
                            <FileIcon mimeType={file.mimeType} name={file.name} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {file.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                              {getFileTypeLabel(file.mimeType, file.name)}
                              {!isFolder && file.size
                                ? ` · ${formatBytes(file.size)}`
                                : ""}
                              {file.modifiedTime
                                ? ` · Diperbarui ${formatDateId(file.modifiedTime)}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Preview & AI Study Panel */}
            <aside className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Pratinjau & Panduan Belajar
                </h2>
              </div>

              {!selectedFile ? (
                <div className="p-8 text-center space-y-2">
                  <FileText className="h-7 w-7 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Pilih berkas kurikulum
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Klik salah satu dokumen untuk membaca pratinjau langsung, membuka berkas di Google Drive, atau meminta ringkasan belajar dari Asisten AI.
                  </p>
                </div>
              ) : (
                <div className="p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <FileIcon
                        mimeType={selectedFile.mimeType}
                        name={selectedFile.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words">
                        {selectedFile.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {getFileTypeLabel(selectedFile.mimeType, selectedFile.name)} ·{" "}
                        {formatBytes(selectedFile.size)} ·{" "}
                        {formatDateId(selectedFile.modifiedTime)}
                      </p>
                    </div>
                  </div>

                  {selectedFile.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                      {selectedFile.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConsultSelectedFile}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Ringkas / Buat Panduan dengan AI
                    </button>

                    {selectedFile.webViewLink && (
                      <a
                        href={selectedFile.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Buka di Google Drive
                      </a>
                    )}
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                    {previewLoading ? (
                      <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                        Memuat isi dokumen…
                      </div>
                    ) : previewError ? (
                      <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg p-3 leading-relaxed">
                        {previewError}
                      </p>
                    ) : previewCsvRows && previewCsvRows.length > 0 ? (
                      <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-auto max-h-[340px]">
                        <table className="min-w-full text-left text-[11px] divide-y divide-slate-200 dark:divide-slate-800">
                          <thead className="bg-slate-50 dark:bg-slate-800/70">
                            <tr>
                              {previewCsvRows[0].map((cell, cIdx) => (
                                <th
                                  key={cIdx}
                                  className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
                                >
                                  {cell || `Kolom ${cIdx + 1}`}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {previewCsvRows.slice(1).map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="px-3 py-1.5 text-slate-600 dark:text-slate-300 whitespace-nowrap"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : previewText ? (
                      <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-lg p-4 max-h-[360px] overflow-y-auto">
                        {previewText}
                      </pre>
                    ) : (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed space-y-2">
                        <p>
                          Format{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {getFileTypeLabel(selectedFile.mimeType, selectedFile.name)}
                          </strong>{" "}
                          dibuka paling baik langsung melalui Google Drive untuk menjaga tata letak asli.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate("coding")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      Praktikkan di Coding Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("academy")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      Kembali ke Akademi
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
