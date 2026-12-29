import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getStatusLabel } from "./fleetEngine";
import type {
  AuditLogEntry,
  DisruptionPrediction,
  FleetScale,
  MissionItem,
  RobotUnit,
  SpatialZone,
  TelemetryPoint,
} from "../types/fleet";

export interface FleetAuditReportInput {
  robots: RobotUnit[];
  zones: SpatialZone[];
  predictions: DisruptionPrediction[];
  missions: MissionItem[];
  auditLogs: AuditLogEntry[];
  scaleFilter: "semua" | FleetScale;
  slaRate: string;
  activeAlertCount: number;
  telemetryHistory?: TelemetryPoint[];
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateStamp(): { fileStamp: string; displayDate: string; displayTime: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return {
    fileStamp: `${y}-${m}-${d}_${hh}${mm}`,
    displayDate: now.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    displayTime: now.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}

function computeSummary(input: FleetAuditReportInput) {
  const scoped =
    input.scaleFilter === "semua"
      ? input.robots
      : input.robots.filter((r) => r.scale === input.scaleFilter);
  const total = scoped.length;
  const operational = scoped.filter(
    (r) => r.status === "aktif" || r.status === "waspada",
  ).length;
  const charging = scoped.filter((r) => r.status === "mengisi").length;
  const standby = scoped.filter((r) => r.status === "siaga").length;
  const troubled = scoped.filter((r) => r.status === "terkendala").length;
  const avgBattery = Math.round(
    scoped.reduce((acc, r) => acc + r.battery, 0) / Math.max(1, total),
  );
  const avgTemp = (
    scoped.reduce((acc, r) => acc + r.motorTempC, 0) / Math.max(1, total)
  ).toFixed(1);
  const avgLidar = Math.round(
    scoped.reduce((acc, r) => acc + r.lidarConfidence, 0) / Math.max(1, total),
  );
  const loadPct = Math.round(
    (scoped.reduce(
      (acc, r) => acc + r.payloadKg / Math.max(1, r.maxPayloadKg),
      0,
    ) /
      Math.max(1, total)) *
      100,
  );
  const scaleLabel =
    input.scaleFilter === "besar"
      ? "Armada Skala Besar"
      : input.scaleFilter === "kecil"
        ? "Armada Skala Kecil"
        : "Semua Skala (Besar & Kecil)";

  return {
    scoped,
    total,
    operational,
    charging,
    standby,
    troubled,
    avgBattery,
    avgTemp,
    avgLidar,
    loadPct,
    scaleLabel,
  };
}

export function exportFleetAuditCsv(input: FleetAuditReportInput): string {
  const stamp = formatDateStamp();
  const s = computeSummary(input);
  const lines: string[] = [];

  lines.push(["LAPORAN AUDIT OPERASIONAL HARIAN - KINETIKA CLOUD"].map(escapeCsvCell).join(","));
  lines.push(["Tanggal Cetak", stamp.displayDate].map(escapeCsvCell).join(","));
  lines.push(["Waktu Cetak", stamp.displayTime].map(escapeCsvCell).join(","));
  lines.push(["Cakupan Laporan", s.scaleLabel].map(escapeCsvCell).join(","));
  lines.push("");

  lines.push("RINGKASAN KPI ARMADA");
  lines.push(["Indikator", "Nilai"].map(escapeCsvCell).join(","));
  [
    ["Total Unit", s.total],
    ["Unit Beroperasi (Aktif/Waspada)", s.operational],
    ["Unit Mengisi Daya", s.charging],
    ["Unit Siaga", s.standby],
    ["Unit Terkendala", s.troubled],
    ["Utilisasi Muatan (%)", s.loadPct],
    ["Rata-rata Baterai (%)", s.avgBattery],
    ["Rata-rata Suhu Motor (C)", s.avgTemp],
    ["Rata-rata Presisi LiDAR (%)", s.avgLidar],
    ["Ketepatan Waktu SLA (%)", input.slaRate],
    ["Risiko Gangguan Aktif", input.activeAlertCount],
  ].forEach((row) => lines.push(row.map(escapeCsvCell).join(",")));
  lines.push("");

  lines.push("KEPADATAN ZONA");
  lines.push(["ID Zona", "Nama Zona", "Kepadatan (%)", "Status"].map(escapeCsvCell).join(","));
  for (const z of input.zones) {
    const level = Math.round(z.congestionLevel);
    const status = level >= 75 ? "Padat Kritis" : level >= 50 ? "Meningkat" : "Lancar";
    lines.push([z.id, z.name, level, status].map(escapeCsvCell).join(","));
  }
  lines.push("");

  lines.push("DETAIL TELEMETRI UNIT ARMADA");
  lines.push(
    [
      "ID",
      "Nama",
      "Skala",
      "Tipe",
      "Hub",
      "Zona",
      "Status",
      "Baterai (%)",
      "Suhu Motor (C)",
      "LiDAR (%)",
      "Latensi (ms)",
      "Muatan (kg)",
      "Kapasitas (kg)",
      "Skor Risiko (0-100)",
      "Anomali",
      "Tugas Aktif",
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  for (const r of s.scoped) {
    lines.push(
      [
        r.id,
        r.name,
        r.scale === "besar" ? "Skala Besar" : "Skala Kecil",
        r.type,
        r.hubName,
        r.zoneId,
        getStatusLabel(r.status),
        Math.round(r.battery),
        r.motorTempC.toFixed(1),
        Math.round(r.lidarConfidence),
        r.latencyMs,
        r.payloadKg,
        r.maxPayloadKg,
        Math.round(r.riskScore),
        r.anomalyTag || "-",
        r.activeTask,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }
  lines.push("");

  lines.push("PREDIKSI GANGGUAN & MITIGASI");
  lines.push(
    [
      "Judul",
      "Keparahan",
      "Probabilitas (%)",
      "ETA (menit)",
      "Kategori",
      "Zona",
      "Unit Terdampak",
      "Status Mitigasi",
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  if (input.predictions.length === 0) {
    lines.push("Tidak ada anomali aktif yang terdeteksi.");
  } else {
    for (const p of input.predictions) {
      lines.push(
        [
          p.title,
          p.severity,
          p.probability,
          p.etaMinutes,
          p.category,
          p.affectedZone,
          p.targetUnitIds.join("; ") || "-",
          p.applied ? "Diterapkan" : "Menunggu",
        ]
          .map(escapeCsvCell)
          .join(","),
      );
    }
  }
  lines.push("");

  lines.push("RINGKASAN MISI HARIAN");
  lines.push(
    [
      "ID Misi",
      "Judul",
      "Unit",
      "Asal",
      "Tujuan",
      "Prioritas",
      "Status",
      "Progres (%)",
      "Muatan (kg)",
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  for (const m of input.missions) {
    lines.push(
      [
        m.id,
        m.title,
        m.assignedRobotName,
        m.origin,
        m.destination,
        m.priority,
        m.status,
        m.progress,
        m.payloadKg,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }
  lines.push("");

  lines.push("JEJAK AUDIT OPERASIONAL");
  lines.push(["Waktu", "Aktor", "Tindakan", "Target", "Hasil"].map(escapeCsvCell).join(","));
  if (input.auditLogs.length === 0) {
    lines.push("Belum ada catatan tindakan manual pada sesi ini.");
  } else {
    for (const log of input.auditLogs) {
      lines.push(
        [log.timestamp, log.actor, log.action, log.target, log.result]
          .map(escapeCsvCell)
          .join(","),
      );
    }
  }

  const filename = `laporan-audit-kinetika-${stamp.fileStamp}.csv`;
  const csvContent = "\uFEFF" + lines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  return filename;
}

export function exportFleetAuditPdf(input: FleetAuditReportInput): string {
  const stamp = formatDateStamp();
  const s = computeSummary(input);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;

  // Header band
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 30, "F");
  doc.setFillColor(29, 78, 216); // blue-700 accent bar
  doc.rect(0, 30, pageWidth, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("KINETIKA CLOUD", marginX, 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text("Laporan Ringkasan Armada & Audit Operasional Harian", marginX, 20.5);

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Dicetak: ${stamp.displayDate}, ${stamp.displayTime}`, pageWidth - marginX, 13, {
    align: "right",
  });
  doc.text(`Cakupan: ${s.scaleLabel}`, pageWidth - marginX, 19.5, {
    align: "right",
  });

  // KPI Summary Grid (4 clean bordered cards)
  let cursorY = 39;
  const kpiGap = 3.5;
  const kpiWidth = (pageWidth - marginX * 2 - kpiGap * 3) / 4;
  const kpiCards = [
    {
      label: "Unit Beroperasi",
      value: `${s.operational}/${s.total}`,
      sub: `${s.charging} mengisi · ${s.standby} siaga`,
    },
    {
      label: "Utilisasi & Baterai",
      value: `${s.loadPct}%`,
      sub: `Baterai rata-rata ${s.avgBattery}%`,
    },
    {
      label: "Ketepatan SLA",
      value: `${input.slaRate}%`,
      sub: `Suhu ${s.avgTemp}°C · LiDAR ${s.avgLidar}%`,
    },
    {
      label: "Risiko Aktif",
      value: `${input.activeAlertCount}`,
      sub: `${s.troubled} unit terkendala`,
    },
  ];

  kpiCards.forEach((card, idx) => {
    const x = marginX + idx * (kpiWidth + kpiGap);
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, cursorY, kpiWidth, 21, 2, 2, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 3.5, cursorY + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(card.value, x + 3.5, cursorY + 13);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(100, 116, 139);
    doc.text(card.sub, x + 3.5, cursorY + 17.8);
  });

  cursorY += 29;

  // Section 1: Fleet Unit Telemetry Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("1. Ringkasan Telemetri Unit Armada", marginX, cursorY);

  autoTable(doc, {
    startY: cursorY + 3,
    margin: { left: marginX, right: marginX },
    head: [["ID", "Nama Unit", "Skala", "Zona", "Status", "Bat.", "Suhu", "LiDAR", "Risiko", "Tugas / Anomali"]],
    body: s.scoped.map((r) => [
      r.id,
      r.name,
      r.scale === "besar" ? "Besar" : "Kecil",
      r.zoneId,
      getStatusLabel(r.status),
      `${Math.round(r.battery)}%`,
      `${r.motorTempC.toFixed(1)}°C`,
      `${Math.round(r.lidarConfidence)}%`,
      `${Math.round(r.riskScore)}`,
      r.anomalyTag ? `${r.anomalyTag}` : r.activeTask,
    ]),
    styles: {
      fontSize: 6.9,
      cellPadding: 2.1,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 6.8,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 14, fontStyle: "bold" },
      1: { cellWidth: 26 },
      2: { cellWidth: 12 },
      3: { cellWidth: 12 },
      4: { cellWidth: 17 },
      5: { cellWidth: 10, halign: "right" },
      6: { cellWidth: 13, halign: "right" },
      7: { cellWidth: 11, halign: "right" },
      8: { cellWidth: 11, halign: "right" },
    },
    didParseCell(hookData) {
      if (hookData.section === "body" && hookData.column.index === 4) {
        const val = String(hookData.cell.raw || "");
        if (val === "Terkendala") {
          hookData.cell.styles.textColor = [190, 18, 60];
          hookData.cell.styles.fontStyle = "bold";
        } else if (val === "Waspada") {
          hookData.cell.styles.textColor = [180, 83, 9];
          hookData.cell.styles.fontStyle = "bold";
        } else if (val === "Aktif") {
          hookData.cell.styles.textColor = [21, 128, 61];
        }
      }
      if (hookData.section === "body" && hookData.column.index === 8) {
        const score = Number(hookData.cell.raw);
        if (score >= 70) {
          hookData.cell.styles.textColor = [190, 18, 60];
          hookData.cell.styles.fontStyle = "bold";
        } else if (score >= 45) {
          hookData.cell.styles.textColor = [180, 83, 9];
        }
      }
    },
  });

  const getNextY = (offset = 8) => {
    const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
    return lastY + offset;
  };

  // Section 2: Zone Congestion & Disruption Predictions
  let y = getNextY(8);
  if (y > 245) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("2. Kepadatan Zona Operasional", marginX, y);

  autoTable(doc, {
    startY: y + 3,
    margin: { left: marginX, right: marginX },
    head: [["ID", "Nama Zona", "Tipe", "Kepadatan (%)", "Status Koridor"]],
    body: input.zones.map((z) => {
      const level = Math.round(z.congestionLevel);
      return [
        z.id,
        z.name,
        z.kind,
        `${level}%`,
        level >= 75 ? "Padat Kritis" : level >= 50 ? "Meningkat" : "Lancar",
      ];
    }),
    styles: {
      fontSize: 7.4,
      cellPadding: 2.3,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Section 3: Disruption Predictions
  y = getNextY(8);
  if (y > 245) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("3. Prediksi Gangguan & Status Mitigasi", marginX, y);

  autoTable(doc, {
    startY: y + 3,
    margin: { left: marginX, right: marginX },
    head: [["Skenario Gangguan", "Level", "Prob.", "ETA", "Unit / Zona", "Status"]],
    body:
      input.predictions.length === 0
        ? [["Tidak ada anomali signifikan terdeteksi pada saat cetak.", "-", "-", "-", "-", "Aman"]]
        : input.predictions.map((p) => [
            p.title,
            p.severity.toUpperCase(),
            `${p.probability}%`,
            `${p.etaMinutes} mnt`,
            p.targetUnitIds.slice(0, 3).join(", ") || p.affectedZone,
            p.applied ? "Diterapkan" : "Menunggu",
          ]),
    styles: {
      fontSize: 7.2,
      cellPadding: 2.3,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Section 4: Daily Mission Summary & Audit Trail
  y = getNextY(8);
  if (y > 240) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("4. Jejak Audit Operasional Terbaru", marginX, y);

  autoTable(doc, {
    startY: y + 3,
    margin: { left: marginX, right: marginX },
    head: [["Waktu", "Aktor", "Tindakan", "Target", "Hasil"]],
    body:
      input.auditLogs.length === 0
        ? [["-", "Sistem Cloud", "Belum ada tindakan manual tercatat pada sesi ini", "-", "-"]]
        : input.auditLogs.slice(0, 15).map((log) => [
            log.timestamp,
            log.actor,
            log.action,
            log.target,
            log.result,
          ]),
    styles: {
      fontSize: 7.1,
      cellPadding: 2.2,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  // Audit Sign-off block
  y = getNextY(10);
  if (y > 258) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(marginX, y, pageWidth - marginX * 2, 22, 2, 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text("Verifikasi Audit Operasional Harian", marginX + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text("Penanggung Jawab: ____________________________________", marginX + 4, y + 14.5);
  doc.text(`ID Laporan: AUD-${stamp.fileStamp}`, pageWidth - marginX - 4, y + 14.5, {
    align: "right",
  });
  doc.text(`Misi Tercatat: ${input.missions.length} tugas · Unit Tersedia: ${input.robots.length}`, marginX + 4, y + 19.2);

  // Page footers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Kinetika Cloud · Dokumen Audit Internal Harian`,
      marginX,
      doc.internal.pageSize.getHeight() - 8,
    );
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - marginX,
      doc.internal.pageSize.getHeight() - 8,
      { align: "right" },
    );
  }

  const filename = `laporan-audit-kinetika-${stamp.fileStamp}.pdf`;
  doc.save(filename);
  return filename;
}

function calcDistribution(values: number[]) {
  if (values.length === 0) {
    return { min: 0, max: 0, avg: 0, p90: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const p90Idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.9) - 1);
  return {
    min: Number(sorted[0].toFixed(2)),
    max: Number(sorted[sorted.length - 1].toFixed(2)),
    avg: Number((sum / sorted.length).toFixed(2)),
    p90: Number(sorted[p90Idx].toFixed(2)),
  };
}

export function exportFleetTelemetryJson(input: FleetAuditReportInput): string {
  const stamp = formatDateStamp();
  const s = computeSummary(input);

  const statusCounts = {
    aktif: s.scoped.filter((r) => r.status === "aktif").length,
    waspada: s.scoped.filter((r) => r.status === "waspada").length,
    mengisi: s.scoped.filter((r) => r.status === "mengisi").length,
    terkendala: s.scoped.filter((r) => r.status === "terkendala").length,
    siaga: s.scoped.filter((r) => r.status === "siaga").length,
  };

  const buildScaleSummary = (scale: FleetScale) => {
    const units = s.scoped.filter((r) => r.scale === scale);
    return {
      totalUnits: units.length,
      operationalUnits: units.filter(
        (r) => r.status === "aktif" || r.status === "waspada",
      ).length,
      troubledUnits: units.filter((r) => r.status === "terkendala").length,
      avgBatteryPercent: calcDistribution(units.map((r) => r.battery)).avg,
      avgMotorTempC: calcDistribution(units.map((r) => r.motorTempC)).avg,
      avgRiskScore: calcDistribution(units.map((r) => r.riskScore)).avg,
      avgLidarConfidencePercent: calcDistribution(
        units.map((r) => r.lidarConfidence),
      ).avg,
    };
  };

  const hubMap = new Map<string, RobotUnit[]>();
  for (const r of s.scoped) {
    const list = hubMap.get(r.hubId) || [];
    list.push(r);
    hubMap.set(r.hubId, list);
  }

  const hubBreakdown = Array.from(hubMap.entries()).map(([hubId, units]) => ({
    hubId,
    hubName: units[0]?.hubName || hubId,
    totalUnits: units.length,
    operationalUnits: units.filter(
      (u) => u.status === "aktif" || u.status === "waspada",
    ).length,
    troubledUnits: units.filter((u) => u.status === "terkendala").length,
    avgBatteryPercent: calcDistribution(units.map((u) => u.battery)).avg,
    avgRiskScore: calcDistribution(units.map((u) => u.riskScore)).avg,
    avgMotorTempC: calcDistribution(units.map((u) => u.motorTempC)).avg,
  }));

  const payload = {
    schemaVersion: "1.0.0",
    platform: "Kinetika Cloud",
    reportType: "fleet_telemetry_summary",
    generatedAtIso: new Date().toISOString(),
    generatedAtLocal: `${stamp.displayDate}, ${stamp.displayTime}`,
    scope: {
      scaleFilter: input.scaleFilter,
      label: s.scaleLabel,
      totalUnits: s.total,
    },
    summaryMetrics: {
      slaRatePercent: Number(input.slaRate),
      payloadUtilizationPercent: s.loadPct,
      activeAlertCount: input.activeAlertCount,
      statusCounts,
      distributions: {
        batteryPercent: calcDistribution(s.scoped.map((r) => r.battery)),
        motorTempC: calcDistribution(s.scoped.map((r) => r.motorTempC)),
        lidarConfidencePercent: calcDistribution(
          s.scoped.map((r) => r.lidarConfidence),
        ),
        latencyMs: calcDistribution(s.scoped.map((r) => r.latencyMs)),
        riskScore: calcDistribution(s.scoped.map((r) => r.riskScore)),
        speedMs: calcDistribution(s.scoped.map((r) => r.speedMs)),
      },
    },
    scaleBreakdown: {
      besar: buildScaleSummary("besar"),
      kecil: buildScaleSummary("kecil"),
    },
    hubBreakdown,
    zones: input.zones.map((z) => ({
      id: z.id,
      name: z.name,
      kind: z.kind,
      congestionLevelPercent: Math.round(z.congestionLevel),
      status:
        z.congestionLevel >= 75
          ? "padat_kritis"
          : z.congestionLevel >= 50
            ? "meningkat"
            : "lancar",
    })),
    telemetryTimeSeries: (input.telemetryHistory || []).map((pt) => ({
      time: pt.time,
      throughputPerHour: pt.throughput,
      forecastPerHour: pt.forecast,
      upperBand: pt.upperBand,
      lowerBand: pt.lowerBand,
      avgBatteryPercent: pt.avgBattery,
      avgMotorTempC: pt.avgTemp,
      riskIndex: pt.riskIndex,
      largeScaleActive: pt.largeScaleActive,
      smallScaleActive: pt.smallScaleActive,
    })),
    units: s.scoped.map((r) => ({
      id: r.id,
      name: r.name,
      scale: r.scale,
      type: r.type,
      hubId: r.hubId,
      hubName: r.hubName,
      zoneId: r.zoneId,
      status: r.status,
      batteryPercent: Number(r.battery.toFixed(1)),
      motorTempC: Number(r.motorTempC.toFixed(1)),
      lidarConfidencePercent: Math.round(r.lidarConfidence),
      latencyMs: r.latencyMs,
      speedMs: Number(r.speedMs.toFixed(2)),
      payloadKg: r.payloadKg,
      maxPayloadKg: r.maxPayloadKg,
      payloadRatioPercent: Math.round(
        (r.payloadKg / Math.max(1, r.maxPayloadKg)) * 100,
      ),
      riskScore: Math.round(r.riskScore),
      cyclesCompleted: r.cyclesCompleted,
      firmware: r.firmware,
      anomalyTag: r.anomalyTag,
      activeTask: r.activeTask,
      taskProgressPercent: r.taskProgress,
      position: { x: Number(r.x.toFixed(2)), y: Number(r.y.toFixed(2)), headingDeg: r.headingDeg },
      history: {
        motorTempC: r.tempHistory,
        batteryPercent: r.batteryHistory,
      },
    })),
    predictions: input.predictions.map((p) => ({
      id: p.id,
      title: p.title,
      severity: p.severity,
      probabilityPercent: p.probability,
      etaMinutes: p.etaMinutes,
      category: p.category,
      affectedHub: p.affectedHub,
      affectedZone: p.affectedZone,
      targetUnitIds: p.targetUnitIds,
      rootCause: p.rootCause,
      autonomousAction: p.autonomousAction,
      expectedImpact: p.expectedImpact,
      applied: Boolean(p.applied),
      source: p.source || "detektor",
    })),
    missions: input.missions.map((m) => ({
      id: m.id,
      title: m.title,
      scale: m.scale,
      hubName: m.hubName,
      origin: m.origin,
      destination: m.destination,
      assignedRobotId: m.assignedRobotId,
      assignedRobotName: m.assignedRobotName,
      priority: m.priority,
      status: m.status,
      progressPercent: m.progress,
      etaMinutes: m.etaMinutes,
      payloadKg: m.payloadKg,
      createdAt: m.createdAt,
    })),
    auditLogs: input.auditLogs,
  };

  const filename = `telemetri-kinetika-${stamp.fileStamp}.json`;
  const jsonContent = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  return filename;
}
