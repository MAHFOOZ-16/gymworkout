"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, HeartPulse } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";
import { useWorkoutLogs } from "@/lib/data";
import { getMissedCardioSessions, RECOVERY_PROTOCOLS } from "@/lib/recoveryLogic";

export default function RecoveryPage() {
  const { data: logs = [] } = useWorkoutLogs();
  const missed = getMissedCardioSessions(logs);
  const active = RECOVERY_PROTOCOLS.find((protocol) => protocol.missed === missed) ?? RECOVERY_PROTOCOLS[3];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="recovery-summary" style={{ "--recovery-col": active.col } as CSSProperties}>
          <div className="recovery-count">
            <strong className="display">{missed}</strong>
            <span>missed workouts</span>
          </div>
          <div>
            <div className="eyebrow">Recovery plan</div>
            <h1 className="page-title mt-4" style={{ color: active.col }}>
              {active.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm text-[var(--wh)]">{active.action}</p>
            <p className="mt-2 max-w-xl text-[var(--tx)]">{active.tip}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="badge">
                <CalendarDays size={12} /> Monday, Wednesday, Friday
              </span>
              <span className="badge">
                <HeartPulse size={12} /> One session at a time
              </span>
            </div>
            {missed > 0 ? (
              <Link href="/log" className="btn mt-5">
                Start home cardio <ArrowRight size={16} />
              </Link>
            ) : null}
            <div className="recovery-decision-grid">
              <div><span>Plan rhythm</span><strong>Mon / Wed / Fri</strong></div>
              <div><span>Current action</span><strong>{missed === 0 ? "Maintain" : missed === 1 ? "Complete one" : missed === 2 ? "Reset" : "Restart"}</strong></div>
              <div><span>Rule</span><strong>No double sessions</strong></div>
            </div>
          </div>
        </div>

        <Section label="Recovery rules">
          <div className="protocol-ladder">
            {RECOVERY_PROTOCOLS.map((protocol, index) => (
              <div key={protocol.missed} className={`protocol-step ${protocol.missed === missed ? "is-active" : ""}`} style={{ "--step-col": protocol.col } as CSSProperties}>
                <span className="protocol-step-index">0{index}</span>
                <div className="display text-3xl" style={{ color: protocol.col }}>
                  {protocol.title}
                </div>
                <p className="mt-2 text-[var(--wh)]">{protocol.action}</p>
                <p className="mt-1 text-[var(--tx)]">{protocol.tip}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
