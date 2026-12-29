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
    title: "Keep teams focused during school breaks",
    desc: "Employees’ children join structured holiday coding and robotics club days so working parents stay calm, present, and productive during peak business periods.",
  },
  {
    code: "02",
    title: "Turn CSR into measurable future skills",
    desc: "Fund hands-on Game Coding, Web Dev, 3D Printing, and Robotics access for both employees’ families and underserved youth in your local community.",
  },
  {
    code: "03",
    title: "Sustain peak holiday SLA & morale",
    desc: "Combine human care with autonomous fleet automation—reducing seasonal burnout, overtime stress, and operational bottlenecks across hubs.",
  },
];

const PARTNERSHIP_TIERS = [
  {
    id: "starter",
    name: "Team Partner",
    fit: "Up to 25 employee families",
    summary:
      "Reserved seats across school-holiday club days plus quarterly parent progress summaries.",
    includes: [
      "1–2 hr weekly & holiday club access",
      "Coach-guided peer project tracks",
      "Quarterly family engagement report",
    ],
  },
  {
    id: "performance",
    name: "Holiday Performance Partner",
    fit: "25–150 employee families",
    summary:
      "Full holiday continuity program tailored around peak logistics, retail, or year-end cycles.",
    includes: [
      "Priority holiday-week club scheduling",
      "Dedicated corporate family showcase day",
      "HR attendance & morale impact digest",
    ],
  },
  {
    id: "community",
    name: "Community Impact Leader",
    fit: "150+ employees & regional hubs",
    summary:
      "Co-branded innovation club connecting corporate mentors, fleet tech, and sponsored local youth.",
    includes: [
      "Matched scholarships for local students",
      "On-site robotics demo & mentor volunteering",
      "Annual SDGs & governance impact dossier",
    ],
  },
];

const HOLIDAY_CHECKLIST = [
  {
    id: "hc-calendar",
    title: "Align club calendar with peak holiday & school-break weeks",
    detail: "Publish dates early so working parents can plan shifts confidently.",
  },
  {
    id: "hc-auto",
    title: "Enable automated battery & thermal safety scripts before peak rush",
    detail: "Keep autonomous fleet units reliable while teams run leaner shifts.",
  },
  {
    id: "hc-mentor",
    title: "Nominate 2–4 internal engineers or managers as guest mentors",
    detail: "Inspire children and teens with real-world career stories.",
  },
  {
    id: "hc-audit",
    title: "Schedule weekly CSV/PDF operational & family-impact check-ins",
    detail: "Track SLA continuity, risk alerts, and participation side by side.",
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
    // Assumptions: ~40% of staff are parents with school-age kids, 3 focused hrs recovered per week per parent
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
            <span>The Community for Corporates</span>
          </div>
          <h2
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
            style={{ textWrap: "balance" }}
          >
            Improve business performance during holiday periods
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Partner with the club to support working parents through school breaks, keep holiday operations steady with autonomous readiness, and invest directly in the next generation of creative technology builders.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-5 py-3.5 shrink-0">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Live Fleet Holiday Readiness
          </p>
          <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {fleetReadyPct}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {robots.length} units monitored across hubs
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
              Holiday Performance Estimator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Estimate recovered working-parent focus and community impact across peak holiday weeks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Team Size (Employees)
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {employeeCount}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={10}
                value={employeeCount}
                onChange={(e) => setEmployeeCount(Number(e.target.value))}
                aria-label="Corporate team size"
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Holiday / Break Weeks per Year
                </span>
                <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {holidayWeeks} weeks
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                value={holidayWeeks}
                onChange={(e) => setHolidayWeeks(Number(e.target.value))}
                aria-label="Holiday weeks per year"
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Supported Parents
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {impact.participatingParents}
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Focus Hours / Yr
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                {impact.focusedHoursRecovered}
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Continuity Lift
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                +{impact.estContinuityLiftPct}%
              </p>
            </div>
            <div className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Youth Sponsored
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
                  Holiday Readiness Checklist
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Four steps to prepare teams and fleet systems before peak breaks.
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
                Fleet & Audit Reports
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("sdgs")}
                className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                View SDGs Impact
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onConsult(
                `Draft a concise corporate partnership proposal for the "${selectedTier.name}" tier aimed at improving business performance during holiday periods: ${employeeCount} employees, ${holidayWeeks} break weeks/year, ~${impact.focusedHoursRecovered} recovered parent focus hours/year, and ${impact.communityKidsSponsored} local youth sponsored. Current fleet holiday readiness is ${fleetReadyPct}%.`,
              )
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-xs font-medium text-white transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Draft corporate holiday proposal with AI
          </button>
        </div>
      </div>
    </section>
  );
}
