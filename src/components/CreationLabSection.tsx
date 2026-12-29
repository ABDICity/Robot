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
    consumer: "Playing a digital game",
    creator: "Designing the rules, scoring, and obstacle logic",
    prompt: "Start by changing one threshold rule in Coding It Yourself.",
  },
  {
    id: "videos",
    consumer: "Watching a robot video clip",
    creator: "Programming how a robot steers, stops, and stays safe",
    prompt: "Test the MicroPython E-Stop and ultrasonic sensor template.",
  },
  {
    id: "apps",
    consumer: "Scrolling everyday apps passively",
    creator: "Building a small tool that helps family, school, or community",
    prompt: "Write a battery guard rule that prevents downtime automatically.",
  },
  {
    id: "defaults",
    consumer: "Accepting defaults without questioning",
    creator: "Auditing fairness, privacy, energy use, and safety first",
    prompt: "Inspect fleet risk metrics and download a daily audit report.",
  },
];

const CAREER_BRIDGES = [
  {
    id: "health",
    field: "Health & Care",
    title: "Compassionate Assistive Tools",
    example:
      "Future nurses, therapists, and doctors who understand sensors and automation can design safer clinic runners and reminder tools.",
  },
  {
    id: "earth",
    field: "Environment & Farming",
    title: "Smarter Water & Crop Stewardship",
    example:
      "Future ecologists and growers can pair tiny cameras and rovers to spot plant stress early and protect local soil and water.",
  },
  {
    id: "creative",
    field: "Arts, Design & Business",
    title: "Inventive Products & Storytelling",
    example:
      "Future designers, educators, and founders who think creatively with technology turn bold ideas into useful, trustworthy ventures.",
  },
];

const CREATOR_MISSIONS = [
  {
    id: "cm-sketch",
    title: "Sketch a helpful robot for your home or school",
    detail: "Decide what problem it solves and draw its emergency stop button.",
  },
  {
    id: "cm-code",
    title: "Change one rule in Coding It Yourself",
    detail: "Adjust a battery or temperature limit and run Simulation safely.",
  },
  {
    id: "cm-explain",
    title: "Teach someone else how your code works",
    detail: "Use plain words to explain inputs, decisions, and safety checks.",
  },
  {
    id: "cm-share",
    title: "Measure one real improvement",
    detail: "Check energy saved, fewer stops, or time returned to people.",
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
            Future Creators Lab · From Consumer to Creator
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            Creation is the goal, technology is the tool
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Technology is the digital playground of children today. Almost every child has access to a digital device, but we want Australian kids to be able to create technology, not just consume it.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            We believe all Australian children will benefit from learning these skills. Employers of the future will require their employees to be creative and clever with technology, regardless of the career path they pursue.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("coding")}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3.5 w-3.5" />
              Open Coding It Yourself
            </button>
            <button
              type="button"
              onClick={() =>
                onConsult(
                  "Design a fun 30-minute hands-on robotics and coding challenge for Australian kids aged 9-12 using Kinetika Cloud's philosophy 'Creation is the goal, technology is the tool', turning them from passive consumers into confident creators.",
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Generate a kid challenge with AI
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-slate-100 dark:bg-slate-800">
          {!imgFailed ? (
            <img
              src={MEDIA_ASSETS.kidsCreatorLab}
              alt="Smiling Australian primary school children collaborating to build and program a modular robot in a sunlit makerspace"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center p-6 text-xs text-slate-500">
              Young creators robotics workshop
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
                Shifting the Digital Playground Mindset
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Toggle between passive consumption and active creation habits.
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(
                [
                  { id: "consumer", label: "Consumer" },
                  { id: "creator", label: "Creator" },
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
                      : `Upgrade to Creator: ${habit.creator}.`}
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
                  First Creator Checklist
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Four small steps to build creative confidence with tech.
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
            Try your first creator script
            <ArrowRight className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
          </button>
        </div>
      </div>
    </section>
  );
}
