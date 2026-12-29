import type { RobotUnit, SpatialZone } from "../types/fleet";

export type ScriptLanguage = "javascript" | "micropython" | "json";

export interface DiyScript {
  id: string;
  name: string;
  description: string;
  language: ScriptLanguage;
  code: string;
  updatedAt: string;
  isTemplate?: boolean;
}

export interface ScriptCommandAction {
  kind: "command" | "alert" | "mission";
  robotId?: string;
  command?: "charge" | "reroute" | "calibrate" | "toggle_standby";
  message?: string;
  level?: "waspada" | "kritis";
  mission?: {
    title: string;
    robotId: string;
    origin: string;
    destination: string;
    priority: "tinggi" | "normal" | "rendah";
  };
}

export interface ConsoleEntry {
  id: string;
  time: string;
  level: "info" | "action" | "warn" | "error" | "success";
  text: string;
}

export interface ScriptRunResult {
  logs: ConsoleEntry[];
  actions: ScriptCommandAction[];
  durationMs: number;
  error: string | null;
}

export const STARTER_SCRIPTS: DiyScript[] = [
  {
    id: "tpl-battery-guard",
    name: "Otomasi Baterai & Pengisian",
    description:
      "Memantau seluruh unit dan otomatis mengirim robot dengan baterai di bawah 38% ke stasiun pengisian.",
    language: "javascript",
    updatedAt: "Bawaan",
    isTemplate: true,
    code: `// Otomasi Penjaga Baterai Kinetika Cloud
const BATAS_BATERAI = 38;

log(\`Memeriksa \${stats.total} unit (rata-rata baterai \${stats.avgBattery}%)...\`);

let dikirim = 0;
for (const unit of robots) {
  if (unit.status !== "mengisi" && unit.battery < BATAS_BATERAI) {
    command(unit.id, "charge");
    log(\`[CHARGE] \${unit.name} (\${unit.battery}%) diarahkan ke teluk pengisian.\`);
    dikirim++;
  }
}

if (dikirim === 0) {
  log("Seluruh unit berada di atas ambang aman baterai.");
} else {
  alert(\`\${dikirim} unit dialihkan ke pengisian daya oleh skrip kustom.\`, "waspada");
}`,
  },
  {
    id: "tpl-thermal-reroute",
    name: "Deteksi Panas & Reroute Aman",
    description:
      "Mendeteksi lonjakan suhu motor atau risiko tinggi, lalu mengalihkan rute atau mengkalibrasi sensor LiDAR.",
    language: "javascript",
    updatedAt: "Bawaan",
    isTemplate: true,
    code: `// Pengaman Termal & Kalibrasi LiDAR Otomatis
const BATAS_SUHU = 56;
const BATAS_LIDAR = 82;

const zonaPadat = zones.filter((z) => z.congestionLevel >= 65);
if (zonaPadat.length > 0) {
  log(\`Zona padat terdeteksi: \${zonaPadat.map((z) => z.id).join(", ")}\`);
}

for (const unit of robots) {
  if (unit.motorTempC >= BATAS_SUHU && unit.status !== "mengisi") {
    command(unit.id, "reroute");
    log(\`[REROUTE] \${unit.name} suhu \${unit.motorTempC.toFixed(1)}°C — dialihkan ke jalur sejuk.\`);
    if (unit.motorTempC >= 65) {
      alert(\`Suhu kritis \${unit.motorTempC.toFixed(1)}°C pada \${unit.name}!\`, "kritis");
    }
  } else if (unit.lidarConfidence < BATAS_LIDAR) {
    command(unit.id, "calibrate");
    log(\`[LIDAR] Kalibrasi mandiri pada \${unit.name} (presisi \${unit.lidarConfidence}%).\`);
  }
}`,
  },
  {
    id: "tpl-islamicity-pause",
    name: "Mode Jeda Shalat & Adab Publik",
    description:
      "Menyiagakan unit layanan publik (Barista Kios & Table Runner UMKM) dengan sopan saat memasuki jadwal jeda ibadah.",
    language: "javascript",
    updatedAt: "Bawaan",
    isTemplate: true,
    code: `// Kebijakan Hifzh al-Din: Mode Hening & Jeda Layanan Publik
const JENIS_PUBLIK = ["Robot Barista Kios", "Table Runner UMKM"];
const modeJedaAktif = true; // Ubah ke false untuk mengaktifkan kembali

const unitPublik = robots.filter((r) => JENIS_PUBLIK.includes(r.type));
log(\`Ditemukan \${unitPublik.length} unit layanan publik di armada.\`);

if (unitPublik.length === 0) {
  log("Tip: Tambahkan Robot Barista Kios atau Table Runner UMKM dari menu Konsep Robot Lokal.");
} else {
  for (const unit of unitPublik) {
    const perluToggle =
      (modeJedaAktif && unit.status === "aktif") ||
      (!modeJedaAktif && unit.status === "siaga");
    if (perluToggle) {
      command(unit.id, "toggle_standby");
      log(
        modeJedaAktif
          ? \`[SIAGA] \${unit.name} memasuki mode hening waktu shalat.\`
          : \`[AKTIF] \${unit.name} melanjutkan pelayanan dengan salam ramah.\`,
      );
    }
  }
}`,
  },
  {
    id: "tpl-json-rules",
    name: "Aturan Otomasi JSON",
    description:
      "Aturan deklaratif tanpa kode rumit untuk memantau ambang baterai, suhu, sensor, dan beban muatan.",
    language: "json",
    updatedAt: "Bawaan",
    isTemplate: true,
    code: `{
  "name": "Kebijakan Keselamatan Kinetika",
  "rules": [
    {
      "id": "baterai-rendah",
      "description": "Kirim unit ke stasiun pengisian saat baterai < 35%",
      "if": { "field": "battery", "op": "<", "value": 35 },
      "then": { "action": "charge", "message": "Baterai rendah — kembali ke dock pengisian" }
    },
    {
      "id": "lidar-degradasi",
      "description": "Kalibrasi sensor saat kepercayaan LiDAR < 80%",
      "if": { "field": "lidarConfidence", "op": "<", "value": 80 },
      "then": { "action": "calibrate", "message": "Kalibrasi otomatis sensor LiDAR" }
    },
    {
      "id": "risiko-tinggi",
      "description": "Beri peringatan saat skor risiko >= 70",
      "if": { "field": "riskScore", "op": ">=", "value": 70 },
      "then": { "action": "alert_only", "message": "Skor risiko tinggi memerlukan tinjauan" }
    }
  ]
}`,
  },
  {
    id: "tpl-esp32-micropython",
    name: "Firmware ESP32 / MicroPython",
    description:
      "Template kode edge AI siap unduh (.py) untuk mikrokontroler lokal dengan sensor ultrasonik dan tombol E-Stop.",
    language: "micropython",
    updatedAt: "Bawaan",
    isTemplate: true,
    code: `# Firmware Edge Kinetika Cloud (MicroPython ESP32)
# Dilengkapi fail-safe berhenti darurat (E-Stop) & deteksi rintangan lokal
import time
import json
from machine import Pin, ADC

ESTOP_PIN = Pin(15, Pin.IN, Pin.PULL_UP)
MOTOR_RELAY = Pin(2, Pin.OUT)
TEMP_SENSOR = ADC(Pin(34))

BATAS_JARAK_CM = 35
BATAS_SUHU_C = 60.0

def baca_jarak_cm():
    # Ganti dengan driver HC-SR04 / VL53L0X aktual di lapangan
    return 48

def baca_suhu_c():
    return round(32.0 + (TEMP_SENSOR.read() / 4095) * 35.0, 1)

def loop_kendali():
    estop_ditekan = (ESTOP_PIN.value() == 0)
    jarak = baca_jarak_cm()
    suhu = baca_suhu_c()

    if estop_ditekan:
        MOTOR_RELAY.off()
        status = "DARURAT_ESTOP"
    elif jarak < BATAS_JARAK_CM:
        MOTOR_RELAY.off()
        status = "BERHENTI_RINTANGAN"
    elif suhu >= BATAS_SUHU_C:
        MOTOR_RELAY.off()
        status = "JEDA_PANAS"
    else:
        MOTOR_RELAY.on()
        status = "AKTIF_AMAN"

    print(json.dumps({
        "status": status,
        "jarak_cm": jarak,
        "suhu_c": suhu,
    }))

while True:
    loop_kendali()
    time.sleep_ms(500)`,
  },
];

function nowTimeLabel() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function makeLog(
  level: ConsoleEntry["level"],
  text: string,
): ConsoleEntry {
  return {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: nowTimeLabel(),
    level,
    text,
  };
}

function buildReadOnlySnapshot(robots: RobotUnit[], zones: SpatialZone[]) {
  const safeRobots = robots.map((r) =>
    Object.freeze({
      id: r.id,
      name: r.name,
      scale: r.scale,
      type: r.type,
      hubName: r.hubName,
      zoneId: r.zoneId,
      status: r.status,
      battery: Math.round(r.battery * 10) / 10,
      motorTempC: Math.round(r.motorTempC * 10) / 10,
      lidarConfidence: Math.round(r.lidarConfidence),
      riskScore: Math.round(r.riskScore),
      payloadKg: r.payloadKg,
      maxPayloadKg: r.maxPayloadKg,
      speedMs: r.speedMs,
      latencyMs: r.latencyMs,
      activeTask: r.activeTask,
      anomalyTag: r.anomalyTag,
    }),
  );
  const safeZones = zones.map((z) =>
    Object.freeze({
      id: z.id,
      name: z.name,
      congestionLevel: Math.round(z.congestionLevel),
    }),
  );
  const total = safeRobots.length;
  const active = safeRobots.filter(
    (r) => r.status === "aktif" || r.status === "waspada",
  ).length;
  const charging = safeRobots.filter((r) => r.status === "mengisi").length;
  const troubled = safeRobots.filter((r) => r.status === "terkendala").length;
  const avgBattery = Math.round(
    safeRobots.reduce((a, r) => a + r.battery, 0) / Math.max(1, total),
  );
  const avgTemp = Math.round(
    (safeRobots.reduce((a, r) => a + r.motorTempC, 0) / Math.max(1, total)) *
      10,
  ) / 10;

  return {
    safeRobots: Object.freeze(safeRobots),
    safeZones: Object.freeze(safeZones),
    stats: Object.freeze({
      total,
      active,
      charging,
      troubled,
      avgBattery,
      avgTemp,
    }),
  };
}

export function executeDiyScript(
  language: ScriptLanguage,
  code: string,
  robots: RobotUnit[],
  zones: SpatialZone[],
  dryRun: boolean,
): ScriptRunResult {
  const started = performance.now();
  const logs: ConsoleEntry[] = [];
  const actions: ScriptCommandAction[] = [];
  const MAX_LOGS = 100;
  const MAX_ACTIONS = 25;

  const { safeRobots, safeZones, stats } = buildReadOnlySnapshot(robots, zones);

  const pushLog = (level: ConsoleEntry["level"], text: string) => {
    if (logs.length >= MAX_LOGS) return;
    logs.push(makeLog(level, String(text)));
  };

  if (language === "micropython") {
    const lines = code.split("\n");
    const hasEstop = /estop|pin/i.test(code);
    const hasLoop = /while\s+True|def\s+/.test(code);
    pushLog("info", `Memvalidasi skrip MicroPython (${lines.length} baris)...`);
    if (hasEstop) {
      pushLog("success", "Pengaman E-Stop / GPIO terdeteksi pada firmware.");
    } else {
      pushLog(
        "warn",
        "Peringatan keselamatan: tambahkan mekanisme tombol berhenti darurat (E-Stop).",
      );
    }
    if (!hasLoop) {
      pushLog(
        "warn",
        "Fungsi kendali atau loop utama belum ditemukan.",
      );
    }
    const sample = safeRobots[0];
    pushLog(
      "action",
      `[Simulasi Serial ESP32] {"status":"${
        sample && sample.motorTempC >= 60 ? "JEDA_PANAS" : "AKTIF_AMAN"
      }","jarak_cm":${sample && sample.lidarConfidence < 80 ? 28 : 54},"suhu_c":${
        sample?.motorTempC ?? 36.2
      },"unit_ref":"${sample?.id ?? "KR-01"}"}`,
    );
    pushLog(
      "info",
      "Gunakan tombol Unduh (.py) untuk mengunggah firmware ini ke papan ESP32 / Pico.",
    );
    return {
      logs,
      actions: [],
      durationMs: Math.max(1, Math.round(performance.now() - started)),
      error: null,
    };
  }

  if (language === "json") {
    try {
      const parsed = JSON.parse(code);
      if (!parsed || !Array.isArray(parsed.rules)) {
        throw new Error('JSON harus memiliki array "rules".');
      }
      pushLog(
        "info",
        `Memuat aturan "${parsed.name || "Tanpa Nama"}" (${parsed.rules.length} aturan).`,
      );
      for (const rule of parsed.rules) {
        if (!rule?.if || !rule?.then) {
          pushLog("warn", `Melewati aturan tidak lengkap: ${rule?.id || "?"}`);
          continue;
        }
        const { field, op, value } = rule.if;
        const targetAction = rule.then.action;
        const msg = rule.then.message || rule.description || rule.id;

        for (const unit of safeRobots) {
          const payloadRatio = Math.round(
            (unit.payloadKg / Math.max(1, unit.maxPayloadKg)) * 100,
          );
          const actual =
            field === "payloadRatio"
              ? payloadRatio
              : (unit as unknown as Record<string, number>)[field];
          if (typeof actual !== "number") continue;

          const matched =
            (op === "<" && actual < value) ||
            (op === "<=" && actual <= value) ||
            (op === ">" && actual > value) ||
            (op === ">=" && actual >= value) ||
            (op === "==" && actual === value);

          if (matched && actions.length < MAX_ACTIONS) {
            if (targetAction === "alert_only") {
              actions.push({
                kind: "alert",
                message: `${unit.name}: ${msg} (${field}=${actual})`,
                level: "waspada",
              });
              pushLog(
                "warn",
                `[${dryRun ? "SIMULASI " : ""}ALERT] ${unit.name}: ${msg} (${field}=${actual})`,
              );
            } else if (
              ["charge", "reroute", "calibrate", "toggle_standby"].includes(
                targetAction,
              )
            ) {
              actions.push({
                kind: "command",
                robotId: unit.id,
                command: targetAction,
                message: msg,
              });
              pushLog(
                "action",
                `[${dryRun ? "SIMULASI " : ""}${targetAction.toUpperCase()}] ${unit.name} — ${msg} (${field}=${actual})`,
              );
            }
          }
        }
      }
      if (actions.length === 0) {
        pushLog("success", "Tidak ada unit yang melanggar ambang aturan saat ini.");
      }
      return {
        logs,
        actions,
        durationMs: Math.max(1, Math.round(performance.now() - started)),
        error: null,
      };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Format JSON tidak valid.";
      pushLog("error", `Kesalahan JSON: ${msg}`);
      return {
        logs,
        actions: [],
        durationMs: Math.max(1, Math.round(performance.now() - started)),
        error: msg,
      };
    }
  }

  // JavaScript Sandbox Runner
  const validIds = new Set(safeRobots.map((r) => r.id));
  const validCommands = new Set([
    "charge",
    "reroute",
    "calibrate",
    "toggle_standby",
  ]);

  const apiLog = (...args: unknown[]) => {
    const line = args
      .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
      .join(" ");
    pushLog("info", line);
  };

  const apiCommand = (robotId: string, cmd: string) => {
    if (actions.length >= MAX_ACTIONS) {
      pushLog("warn", `Batas ${MAX_ACTIONS} perintah per eksekusi tercapai.`);
      return;
    }
    if (!validIds.has(robotId)) {
      pushLog("warn", `ID unit tidak ditemukan: ${robotId}`);
      return;
    }
    if (!validCommands.has(cmd)) {
      pushLog("warn", `Perintah tidak dikenal: ${cmd}`);
      return;
    }
    actions.push({
      kind: "command",
      robotId,
      command: cmd as ScriptCommandAction["command"],
    });
  };

  const apiAlert = (message: string, level: "waspada" | "kritis" = "waspada") => {
    if (actions.length >= MAX_ACTIONS) return;
    actions.push({
      kind: "alert",
      message: String(message),
      level: level === "kritis" ? "kritis" : "waspada",
    });
    pushLog(
      level === "kritis" ? "error" : "warn",
      `[${dryRun ? "SIMULASI " : ""}PERINGATAN ${level.toUpperCase()}] ${message}`,
    );
  };

  const apiCreateMission = (payload: {
    title?: string;
    robotId?: string;
    origin?: string;
    destination?: string;
    priority?: "tinggi" | "normal" | "rendah";
  }) => {
    if (actions.length >= MAX_ACTIONS) return;
    if (!payload?.title || !payload?.robotId || !validIds.has(payload.robotId)) {
      pushLog("warn", "createMission membutuhkan title dan robotId yang valid.");
      return;
    }
    actions.push({
      kind: "mission",
      mission: {
        title: String(payload.title),
        robotId: String(payload.robotId),
        origin: String(payload.origin || "Zona A"),
        destination: String(payload.destination || "Zona D"),
        priority:
          payload.priority === "tinggi" || payload.priority === "rendah"
            ? payload.priority
            : "normal",
      },
    });
    pushLog(
      "action",
      `[${dryRun ? "SIMULASI " : ""}MISI] "${payload.title}" -> ${payload.robotId}`,
    );
  };

  // Block obvious browser globals in parameter shadowing
  try {
    const fn = new Function(
      "robots",
      "zones",
      "stats",
      "log",
      "command",
      "alert",
      "createMission",
      "window",
      "document",
      "fetch",
      "localStorage",
      `"use strict";\n${code}`,
    );
    fn(
      safeRobots,
      safeZones,
      stats,
      apiLog,
      apiCommand,
      apiAlert,
      apiCreateMission,
      undefined,
      undefined,
      undefined,
      undefined,
    );
    pushLog(
      "success",
      `Selesai dalam ${Math.max(1, Math.round(performance.now() - started))} ms · ${
        actions.length
      } tindakan ${dryRun ? "disimulasikan" : "dieksekusi"}.`,
    );
    return {
      logs,
      actions,
      durationMs: Math.max(1, Math.round(performance.now() - started)),
      error: null,
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Terjadi kesalahan eksekusi skrip.";
    pushLog("error", `Kesalahan runtime/sintaks: ${msg}`);
    return {
      logs,
      actions: [],
      durationMs: Math.max(1, Math.round(performance.now() - started)),
      error: msg,
    };
  }
}
