import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  Code2,
  MessageSquare,
  Plus,
  Square,
  Trash2,
  Trophy,
} from "lucide-react";
import type { NavView } from "../types/fleet";

interface CodersClubSectionProps {
  onNavigate: (view: NavView) => void;
  onConsult: (prompt: string) => void;
}

type ClubTrack =
  | "all"
  | "games"
  | "web"
  | "apps"
  | "print3d"
  | "robotics";

interface ClubChallenge {
  id: string;
  levelReq: number;
  track: Exclude<ClubTrack, "all">;
  trackLabel: string;
  title: string;
  goal: string;
  xp: number;
}

interface ClubSessionLog {
  id: string;
  date: string;
  track: Exclude<ClubTrack, "all">;
  durationHrs: 1 | 1.5 | 2;
  note: string;
}

const STORAGE_KEY_CLUB_CHALLENGES = "kinetika_club_challenges_v1";
const STORAGE_KEY_CLUB_SESSIONS = "kinetika_club_sessions_v1";

const CLUB_PILLARS = [
  {
    code: "01",
    title: "A club, not a course",
    body: "Like learning an instrument or a sport, technology takes regular practice—fresh challenges and weekly 1–2 hour after-school sessions build lasting skill.",
  },
  {
    code: "02",
    title: "Self-paced training",
    body: "No one is rushed through fixed instructions or left behind. Coders collaborate with peers or grow independently alongside supportive coaches.",
  },
  {
    code: "03",
    title: "Continual improvement",
    body: "There are no shortcuts. Completing real achievements rewards progress and unlocks harder, more exciting challenges step by step.",
  },
  {
    code: "04",
    title: "Achieve mastery",
    body: "Whether it takes one year or three, coders progress toward building apps, websites, electronics, and custom robots they are proud of.",
  },
];

const TRACK_OPTIONS: Array<{ id: ClubTrack; label: string }> = [
  { id: "all", label: "All Paths" },
  { id: "games", label: "Game Coding" },
  { id: "web", label: "Web Dev" },
  { id: "apps", label: "App Design" },
  { id: "print3d", label: "3D Printing" },
  { id: "robotics", label: "Robotics" },
];

const CLUB_CHALLENGES: ClubChallenge[] = [
  {
    id: "ch-hello",
    levelReq: 1,
    track: "games",
    trackLabel: "Game Coding",
    title: 'Print "Hello World" & customize your first sprite',
    goal: "Change message text, score counter, and trigger sound on click.",
    xp: 100,
  },
  {
    id: "ch-web-card",
    levelReq: 1,
    track: "web",
    trackLabel: "Web Dev",
    title: "Build a personal creator profile page",
    goal: "Structure headings, colors, and a link to your favourite project.",
    xp: 100,
  },
  {
    id: "ch-game-loop",
    levelReq: 2,
    track: "games",
    trackLabel: "Game Coding",
    title: "Design a mini obstacle-dodge game",
    goal: "Add movement controls, collision detection, and a high-score tracker.",
    xp: 150,
  },
  {
    id: "ch-app-proto",
    levelReq: 2,
    track: "apps",
    trackLabel: "App Design",
    title: "Prototype a helpful daily checklist app",
    goal: "Sketch screens on paper, then wire interactive buttons and feedback.",
    xp: 150,
  },
  {
    id: "ch-3d-keychain",
    levelReq: 2,
    track: "print3d",
    trackLabel: "3D Printing",
    title: "Model & slice a custom 3D-printed bracket",
    goal: "Measure accurately in millimetres before printing your first part.",
    xp: 150,
  },
  {
    id: "ch-robo-guard",
    levelReq: 2,
    track: "robotics",
    trackLabel: "Robotics",
    title: "Write a live battery guard rule in Coding Studio",
    goal: "Simulate safe charging thresholds without interrupting active tasks.",
    xp: 175,
  },
  {
    id: "ch-web-live",
    levelReq: 3,
    track: "web",
    trackLabel: "Web Dev",
    title: "Publish a responsive multi-section club website",
    goal: "Include mobile layout, accessible contrast, and dark mode toggle.",
    xp: 200,
  },
  {
    id: "ch-3d-chassis",
    levelReq: 3,
    track: "print3d",
    trackLabel: "3D Printing",
    title: "Design a modular 3D-printed robot sensor mount",
    goal: "Fit ultrasonic/camera housing cleanly with screw tolerances.",
    xp: 225,
  },
  {
    id: "ch-app-ship",
    levelReq: 4,
    track: "apps",
    trackLabel: "App Design",
    title: "Ship a polished game or utility app build",
    goal: "Test with peers, fix bugs, and write clear instructions for users.",
    xp: 250,
  },
  {
    id: "ch-robo-esp32",
    levelReq: 4,
    track: "robotics",
    trackLabel: "Robotics",
    title: "Deploy an E-Stop protected MicroPython robot",
    goal: "Combine 3D-printed parts, ultrasonic safety stops, and live telemetry.",
    xp: 300,
  },
];

const LEVEL_THRESHOLDS = [
  { level: 1, title: "Explorer", minXp: 0, maxXp: 200 },
  { level: 2, title: "Builder", minXp: 200, maxXp: 500 },
  { level: 3, title: "Maker", minXp: 500, maxXp: 900 },
  { level: 4, title: "Engineer", minXp: 900, maxXp: 1400 },
  { level: 5, title: "Master", minXp: 1400, maxXp: 1800 },
];

export function CodersClubSection({
  onNavigate,
  onConsult,
}: CodersClubSectionProps) {
  const [selectedTrack, setSelectedTrack] = useState<ClubTrack>("all");
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CLUB_CHALLENGES);
      return raw
        ? (JSON.parse(raw) as string[])
        : ["ch-hello", "ch-web-card", "ch-robo-guard"];
    } catch {
      return ["ch-hello", "ch-web-card", "ch-robo-guard"];
    }
  });

  const [sessions, setSessions] = useState<ClubSessionLog[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CLUB_SESSIONS);
      return raw
        ? (JSON.parse(raw) as ClubSessionLog[])
        : [
            {
              id: "sess-1",
              date: "This week",
              track: "robotics",
              durationHrs: 1.5,
              note: "Tested battery guard script and E-Stop logic with peers.",
            },
          ];
    } catch {
      return [];
    }
  });

  const [newTrack, setNewTrack] = useState<Exclude<ClubTrack, "all">>("robotics");
  const [newDuration, setNewDuration] = useState<1 | 1.5 | 2>(1.5);
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CLUB_CHALLENGES,
        JSON.stringify(doneIds),
      );
    } catch {
      // ignore
    }
  }, [doneIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CLUB_SESSIONS,
        JSON.stringify(sessions.slice(0, 16)),
      );
    } catch {
      // ignore
    }
  }, [sessions]);

  const totalXp = useMemo(
    () =>
      CLUB_CHALLENGES.filter((c) => doneIds.includes(c.id)).reduce(
        (acc, c) => acc + c.xp,
        0,
      ),
    [doneIds],
  );

  const currentTier = useMemo(() => {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (totalXp >= LEVEL_THRESHOLDS[i].minXp) return LEVEL_THRESHOLDS[i];
    }
    return LEVEL_THRESHOLDS[0];
  }, [totalXp]);

  const progressPct = useMemo(() => {
    if (currentTier.level === 5) return 100;
    const span = currentTier.maxXp - currentTier.minXp;
    return Math.min(
      100,
      Math.max(4, Math.round(((totalXp - currentTier.minXp) / span) * 100)),
    );
  }, [totalXp, currentTier]);

  const visibleChallenges = useMemo(
    () =>
      selectedTrack === "all"
        ? CLUB_CHALLENGES
        : CLUB_CHALLENGES.filter((c) => c.track === selectedTrack),
    [selectedTrack],
  );

  const distinctTracksTouched = useMemo(() => {
    const s = new Set<string>();
    CLUB_CHALLENGES.filter((c) => doneIds.includes(c.id)).forEach((c) =>
      s.add(c.track),
    );
    return s.size;
  }, [doneIds]);

  const totalHours = useMemo(
    () => sessions.reduce((acc, s) => acc + s.durationHrs, 0),
    [sessions],
  );

  const achievements = useMemo(
    () => [
      {
        id: "a-spark",
        title: "First Spark",
        desc: "Complete your first challenge",
        unlocked: doneIds.length >= 1,
      },
      {
        id: "a-climb",
        title: "Self-Paced Climber",
        desc: "Reach Level 2 (Builder)",
        unlocked: currentTier.level >= 2,
      },
      {
        id: "a-multi",
        title: "Multi-Path Explorer",
        desc: "Progress across 3+ tech paths",
        unlocked: distinctTracksTouched >= 3,
      },
      {
        id: "a-3d",
        title: "Hardware & 3D Maker",
        desc: "Complete a 3D Printing challenge",
        unlocked:
          doneIds.includes("ch-3d-keychain") ||
          doneIds.includes("ch-3d-chassis"),
      },
      {
        id: "a-robo",
        title: "Robotics Creator",
        desc: "Complete a Robotics challenge",
        unlocked:
          doneIds.includes("ch-robo-guard") ||
          doneIds.includes("ch-robo-esp32"),
      },
      {
        id: "a-mastery",
        title: "Path to Mastery",
        desc: "Reach Level 4 (Engineer) or higher",
        unlocked: currentTier.level >= 4,
      },
    ],
    [doneIds, currentTier.level, distinctTracksTouched],
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  function toggleChallenge(id: string) {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleLogSession(e: React.FormEvent) {
    e.preventDefault();
    const label = new Date().toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
    });
    const entry: ClubSessionLog = {
      id: `sess-${Date.now()}`,
      date: label,
      track: newTrack,
      durationHrs: newDuration,
      note:
        newNote.trim() ||
        `Weekly ${newDuration} hr practice session (${newTrack}).`,
    };
    setSessions((prev) => [entry, ...prev].slice(0, 12));
    setNewNote("");
  }

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header & Level Summary */}
      <div className="p-6 sm:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400 tracking-wide">
            Weekly After-School Club · 1–2 Hours · Ages Kids & Teens
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            A club, not a course
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Learning about technology isn’t achieved in a day—it’s more like learning an instrument or a sport. Explore Game Coding, Website Development, 3D Printing, Robotics, and App Design at your own pace with supportive coaches and peers.
          </p>
        </div>

        {/* Clean Level Progress Card */}
        <div className="w-full lg:w-[320px] shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Current Club Level
              </p>
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Level {currentTier.level} · {currentTier.title}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-400">
              {totalXp} XP
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {unlockedCount}/{achievements.length} achievements
            </span>
            <span>
              {sessions.length} sessions ({totalHours} hrs)
            </span>
          </div>
        </div>
      </div>

      {/* 4 Philosophy Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 border-b border-slate-200 dark:border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
        {CLUB_PILLARS.map((p) => (
          <div key={p.code} className="p-5 space-y-1.5">
            <p className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
              {p.code}
            </p>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {p.title}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {p.body}
            </p>
          </div>
        ))}
      </div>

      {/* Main Split: Level Up Challenges + Achievements & Weekly Log */}
      <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Left: Level Up Challenge Board */}
        <div className="xl:col-span-7 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Level Up — Choose Your Own Path
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Go from “Hello World” to shipping apps or building a 3D-printed robot.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("coding")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5" />
              Open Coding Studio
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TRACK_OPTIONS.map((t) => {
              const active = selectedTrack === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTrack(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-slate-900 text-white dark:bg-blue-600 dark:text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {visibleChallenges.map((ch) => {
              const done = doneIds.includes(ch.id);
              const unlocked = currentTier.level >= ch.levelReq || done;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => toggleChallenge(ch.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 transition-colors ${
                    done
                      ? "bg-emerald-50/35 dark:bg-emerald-950/15"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {done ? (
                      <CheckSquare className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium leading-snug ${
                          done
                            ? "text-slate-500 line-through dark:text-slate-400"
                            : unlocked
                              ? "text-slate-900 dark:text-slate-100"
                              : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {ch.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {ch.goal}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {ch.trackLabel} · Suggested Lv. {ch.levelReq}
                        {!unlocked ? " (stretch goal)" : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
                    +{ch.xp} XP
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Earn Achievements & Keep Training Log */}
        <div className="xl:col-span-5 p-6 space-y-6">
          {/* Achievements */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Earn Achievements
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {unlockedCount}/{achievements.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {achievements.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-lg border p-3 ${
                    a.unlocked
                      ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/25"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 opacity-75"
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      a.unlocked
                        ? "text-emerald-800 dark:text-emerald-300"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {a.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {a.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Keep Training Weekly Session Logger */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Keep Training — Weekly Sessions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Log 1–2 hour after-school club sessions to build steady mastery.
              </p>
            </div>

            <form onSubmit={handleLogSession} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newTrack}
                  onChange={(e) =>
                    setNewTrack(e.target.value as Exclude<ClubTrack, "all">)
                  }
                  aria-label="Session focus track"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {TRACK_OPTIONS.filter((t) => t.id !== "all").map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newDuration}
                  onChange={(e) =>
                    setNewDuration(Number(e.target.value) as 1 | 1.5 | 2)
                  }
                  aria-label="Session duration"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value={1}>1 hour</option>
                  <option value={1.5}>1.5 hours</option>
                  <option value={2}>2 hours</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="What did you build or practice today?"
                  className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-3 py-2 text-xs font-medium text-white shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log
                </button>
              </div>
            </form>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden max-h-[180px] overflow-y-auto">
              {sessions.length === 0 ? (
                <p className="p-3 text-xs text-slate-400">
                  No weekly sessions logged yet.
                </p>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    className="px-3 py-2.5 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {s.date} · {s.durationHrs} hr ·{" "}
                        {TRACK_OPTIONS.find((t) => t.id === s.track)?.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {s.note}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove session log"
                      onClick={() =>
                        setSessions((prev) => prev.filter((x) => x.id !== s.id))
                      }
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 p-0.5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onConsult(
                  `Act as a supportive Coders Club Coach. My coder is currently Level ${currentTier.level} (${currentTier.title}, ${totalXp} XP) and interested in "${selectedTrack === "all" ? "Game Coding, Web Dev, 3D Printing, Robotics, and App Design" : selectedTrack}". Suggest one fun, self-paced 1.5-hour weekly club challenge and the next achievement to aim for.`,
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              Ask Club Coach AI for next challenge
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
