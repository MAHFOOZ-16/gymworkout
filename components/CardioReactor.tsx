import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Dumbbell, Home, Timer } from "lucide-react";

type ReactorStat = {
  label: string;
  value: string | number;
  accent?: string;
};

type CardioReactorProps = {
  title: string;
  subtitle: string;
  completion: number;
  color: string;
  mode: string;
  isRest: boolean;
  stats: ReactorStat[];
};

export function CardioReactor({ title, subtitle, completion, color, mode, isRest, stats }: CardioReactorProps) {
  const trainingPath = isRest ? "Recovery day" : mode === "gym" ? "Gym cardio" : "Home cardio";
  const protocol = getProtocolReadout(title, mode, isRest);
  const ModeIcon = mode === "gym" ? Dumbbell : Home;

  return (
    <section className="today-overview" style={{ "--session-col": color } as CSSProperties}>
      <div className="today-copy">
        <div className="eyebrow">Today&apos;s session</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge">
            <ModeIcon size={12} /> {isRest ? "Recovery" : `${mode} workout`}
          </span>
          <span className="badge">
            <CalendarDays size={12} /> 3 sessions / week
          </span>
        </div>
        <h1 className="page-title mt-5">{title}</h1>
        <p className="page-copy mt-3">{subtitle}</p>
        <div className="reactor-program-strip" style={{ "--program-col": color } as CSSProperties}>
          {protocol.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
        <div className="session-telemetry" style={{ "--telemetry-col": color } as CSSProperties}>
          <div>
            <span>Protocol</span>
            <strong>{trainingPath}</strong>
          </div>
          <div>
            <span>Weekly load</span>
            <strong>3 precision sessions</strong>
          </div>
          <div>
            <span>Rule</span>
            <strong>Move well, recover well</strong>
          </div>
        </div>
        <Link href={isRest ? "/recovery" : "/log"} className="btn mt-6">
          {isRest ? "View recovery" : "Start workout"} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="today-progress">
        <div className="today-progress-kicker"><Timer size={15} /> Session completion</div>
        <div className="today-progress-number">
          <strong className="display" style={{ color }}>{completion}%</strong>
          <span>{completion === 100 ? "Completed today" : "Workout progress"}</span>
        </div>
        <div className="progress-rail" style={{ "--rail-pct": `${completion}%` } as CSSProperties}>
          <span />
        </div>
        <div className="today-status">
          <CheckCircle2 size={16} />
          <span>{completion === 100 ? "Session logged" : "Ready when you are"}</span>
        </div>
      </div>
      <div className="overview-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="overview-stat">
            <span>{stat.label}</span>
            <strong className="display" style={{ color: stat.accent ?? "var(--green)" }}>
              {stat.value}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function getProtocolReadout(title: string, mode: string, isRest: boolean) {
  if (isRest) {
    return [
      { label: "session", value: "Mobility / walk" },
      { label: "intensity", value: "Zone easy" },
      { label: "backup", value: "Stretch 12 min" },
      { label: "rule", value: "Recover first" },
    ];
  }

  const normalized = title.toLowerCase();
  if (normalized.includes("lower")) {
    return [
      { label: "machine", value: mode === "gym" ? "Stairmaster 6-8" : "Lower HIIT" },
      { label: "target", value: "300-500 kcal" },
      { label: "priority", value: "Glutes + thighs" },
      { label: "guardrail", value: "Tall posture" },
    ];
  }

  if (normalized.includes("hiit")) {
    return [
      { label: "machine", value: mode === "gym" ? "Row / rope / bike" : "Bodyweight" },
      { label: "target", value: "400-500 kcal" },
      { label: "format", value: "Fast circuits" },
      { label: "guardrail", value: "60 sec rests" },
    ];
  }

  return [
    { label: "machine", value: mode === "gym" ? "Incline walk" : "Dance cardio" },
    { label: "target", value: "350-400 kcal" },
    { label: "target", value: "Zone 2 + core" },
    { label: "guardrail", value: "No rushing" },
  ];
}
