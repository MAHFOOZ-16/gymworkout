"use client";

import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Check, Flame, Gauge, Repeat2, Save, TimerReset } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";
import { WeekCircuit } from "@/components/WeekCircuit";
import { useExercises, useSaveWorkout, useSession } from "@/lib/data";
import { SESSION_DURATIONS, SESSION_META, todayPlan } from "@/lib/workoutPlan";
import { useFitStore } from "@/store/useFitStore";
import type { WorkoutMode } from "@/types/fitos";

export default function LogPage() {
  const router = useRouter();
  const { mode, setMode } = useFitStore();
  const { data: session, isLoading: sessionLoading } = useSession();
  const { data: exercises = [], isLoading, error } = useExercises();
  const saveWorkout = useSaveWorkout();
  const today = todayPlan();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [thigh, setThigh] = useState("");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(
    () => exercises.filter((exercise) => exercise.session_type === today.type && (exercise.mode === mode || exercise.mode === "both")),
    [exercises, mode, today.type],
  );
  const completeCount = filtered.filter((exercise) => checked[exercise.id]).length;
  const pct = filtered.length ? Math.round((completeCount / filtered.length) * 100) : 0;
  const homeEquipment = Array.from(new Set(filtered.map((exercise) => exercise.home_weight).filter(Boolean))).join(" + ");
  const meta = SESSION_META[today.type];
  const readinessLoad = today.isRest ? "Recovery" : `${SESSION_DURATIONS[today.type]} min`;
  const backupPlan = today.isRest ? "No workout to replace" : mode === "gym" ? "Home circuit ready" : "Gym version ready";
  const sessionCards = getSessionCards(today.type, mode, today.isRest);
  const progressState = pct === 100 ? "complete" : pct > 0 ? "in progress" : "ready";
  const isLoggedIn = Boolean(session?.user);

  async function submit() {
    if (!isLoggedIn) {
      router.push("/?next=/log&mode=register");
      return;
    }
    await saveWorkout.mutateAsync({
      session_type: today.type,
      mode,
      exercises_completed: checked,
      completion_pct: pct,
      duration_mins: SESSION_DURATIONS[today.type],
      body_weight: weight ? Number(weight) : null,
      notes: notes || null,
      metric: {
        weight_kg: weight ? Number(weight) : null,
        waist_cm: waist ? Number(waist) : null,
        hips_cm: hips ? Number(hips) : null,
        thigh_cm: thigh ? Number(thigh) : null,
      },
    });
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="log-hero-shell">
          <div className="page-header">
            <div className="eyebrow">Today&apos;s workout</div>
            <h1 className="page-title mt-3">{today.label}</h1>
            <p className="page-copy mt-2">
              Follow the demo order, check off each movement, then save the session with optional body metrics.
            </p>
          </div>
          <aside className="log-readiness-panel" style={{ "--readiness-col": today.col } as CSSProperties}>
            <div>
              <span>Session load</span>
              <strong>{readinessLoad}</strong>
            </div>
            <div>
              <span>Burn target</span>
              <strong>{meta.calories}</strong>
            </div>
            <div>
              <span>Backup plan</span>
              <strong>{backupPlan}</strong>
            </div>
          </aside>
        </div>

        <Section label="Where are you training?">
          <div className="mode-console">
            {(["gym", "home"] as WorkoutMode[]).map((item) => (
              <button
                key={item}
                className={`mode-option ${mode === item ? "is-active" : ""}`}
                onClick={() => setMode(item)}
                style={{ "--mode-col": item === "gym" ? "var(--green)" : "var(--pink)" } as CSSProperties}
                type="button"
              >
                <span>{item}</span>
                  <strong>{item === "gym" ? "Gym equipment" : "Home backup"}</strong>
              </button>
            ))}
          </div>
        </Section>

        <div className="terminal-card protocol-shell overflow-hidden p-4">
          <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <div className="eyebrow">Workout checklist</div>
              <div className="display mt-4 text-5xl" style={{ color: today.col }}>
                {today.label}
              </div>
              <p className="mt-3 max-w-3xl text-sm text-[var(--tx)]">{meta.instructions}</p>
            </div>
            <div className="protocol-meter">
              <TimerReset size={18} />
              <strong className="display">{pct}%</strong>
              <span>{progressState} / {completeCount}/{filtered.length || 0} done</span>
            </div>
          </div>
          <div className="session-command-grid mt-5">
            {sessionCards.map((card) => (
              <div key={card.label} className="session-command-card">
                <span>{card.icon} {card.label}</span>
                <strong>{card.value}</strong>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="badge">{SESSION_DURATIONS[today.type]} min</span>
            <span className="badge">{meta.calories}</span>
            <span className="badge">{meta.focus}</span>
            {mode === "home" ? <span className="badge">Gear: {homeEquipment || "None"}</span> : null}
          </div>
          {!today.isRest ? (
            <button className="btn btn-ghost mt-4" onClick={() => setMode(mode === "gym" ? "home" : "gym")} type="button">
              {mode === "gym" ? "Missed gym? Home backup" : "Back to gym version"}
            </button>
          ) : null}
          <div className="progress-rail mt-5" style={{ "--rail-pct": `${pct}%` } as CSSProperties}>
            <span />
          </div>
        </div>

        <Section label="Weekly plan">
          <WeekCircuit activeType={today.type} />
        </Section>

        <Section label="Exercises">
          {isLoading ? <div className="terminal-card p-4">Loading exercises...</div> : null}
          {error ? <div className="terminal-card terminal-card-danger p-4 text-[var(--pink)]">Could not load exercises.</div> : null}
          <div className="exercise-stack">
            {filtered.map((exercise, index) => {
              const done = Boolean(checked[exercise.id]);
              return (
                <button
                  key={exercise.id}
                  className={`exercise-row ${done ? "is-done" : ""}`}
                  onClick={() => setChecked((current) => ({ ...current, [exercise.id]: !done }))}
                  style={{ "--exercise-col": exercise.mode === "home" ? "var(--pink)" : index % 3 === 0 ? "var(--green)" : index % 3 === 1 ? "var(--cyan)" : "var(--purple)" } as CSSProperties}
                  type="button"
                >
                  <span className="exercise-row-rail" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="exercise-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--green)] text-[var(--green)]">
                    {done ? <Check size={17} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm text-[var(--wh)] ${done ? "line-through" : ""}`}>{exercise.name}</span>
                    <span className="mt-1 block text-[10px] uppercase text-[var(--dim)]">
                      {exercise.sets}x{exercise.reps} / {mode === "home" ? exercise.home_weight || exercise.gym_weight : exercise.gym_weight || exercise.home_weight}
                    </span>
                    {mode === "home" && exercise.home_replaces ? (
                      <span className="exercise-backup-line"><Repeat2 size={11} /> replaces {exercise.home_replaces}</span>
                    ) : null}
                  </span>
                  <span className="exercise-target-chip hidden sm:inline-flex">{exercise.target_muscle}</span>
                </button>
              );
            })}
          </div>
        </Section>

        <Section label="Optional measurements">
          {!isLoggedIn ? (
            <div className="auth-required-card">
              <LockNotice />
              <div>
                <strong>Register before saving today&apos;s workout.</strong>
                <p>Your checklist can be viewed freely, but progress logs and measurements need a private FitOS profile.</p>
              </div>
              <button className="btn" type="button" onClick={() => router.push("/?next=/log&mode=register")}>
                Create profile
              </button>
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-4">
            <input className="field" inputMode="decimal" placeholder="Weight kg" value={weight} onChange={(event) => setWeight(event.target.value)} />
            <input className="field" inputMode="decimal" placeholder="Waist cm" value={waist} onChange={(event) => setWaist(event.target.value)} />
            <input className="field" inputMode="decimal" placeholder="Hips cm" value={hips} onChange={(event) => setHips(event.target.value)} />
            <input className="field border-[var(--green)]" inputMode="decimal" placeholder="Thigh cm" value={thigh} onChange={(event) => setThigh(event.target.value)} />
          </div>
          <textarea className="field mt-3 min-h-28" placeholder="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          <button className="btn mt-3 w-full" onClick={submit} disabled={saveWorkout.isPending || today.isRest || sessionLoading} type="button">
            <Save size={16} /> {saveWorkout.isPending ? "Saving..." : isLoggedIn ? "Mark Session Complete" : "Register to Save Session"}
          </button>
          {saveWorkout.isSuccess ? <p className="mt-3 text-[var(--green)]">Session saved.</p> : null}
          {saveWorkout.error ? <p className="mt-3 text-[var(--pink)]">{saveWorkout.error.message}</p> : null}
        </Section>
      </div>
    </AppShell>
  );
}

function LockNotice() {
  return <span className="auth-lock-dot" aria-hidden="true" />;
}

function getSessionCards(type: string, mode: WorkoutMode, isRest: boolean) {
  if (isRest) {
    return [
      { icon: <Activity size={13} />, label: "Plan", value: "Walk + mobility" },
      { icon: <Gauge size={13} />, label: "Intensity", value: "Easy zone" },
      { icon: <Flame size={13} />, label: "Focus", value: "Recovery first" },
    ];
  }

  if (type === "lower_cardio") {
    return [
      { icon: <Gauge size={13} />, label: "Setup", value: mode === "gym" ? "Stairmaster 6-8" : "Jump / lunge circuit" },
      { icon: <Flame size={13} />, label: "Focus", value: "Glutes + thighs" },
      { icon: <Activity size={13} />, label: "Rule", value: "Tall chest, full foot" },
    ];
  }

  if (type === "full_hiit") {
    return [
      { icon: <Gauge size={13} />, label: "Setup", value: mode === "gym" ? "Row / ropes / sprint" : "4 round HIIT" },
      { icon: <Flame size={13} />, label: "Focus", value: "Highest effort day" },
      { icon: <Activity size={13} />, label: "Rule", value: "Move fast, rest 60s" },
    ];
  }

  return [
    { icon: <Gauge size={13} />, label: "Setup", value: mode === "gym" ? "Incline 8-10" : "Dance cardio" },
    { icon: <Flame size={13} />, label: "Focus", value: "Zone 2 + core" },
    { icon: <Activity size={13} />, label: "Rule", value: "Slightly breathless" },
  ];
}
