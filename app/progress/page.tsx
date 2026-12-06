"use client";

import type { CSSProperties } from "react";
import { Camera, Upload } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MeasurementChart, MonthlyCompletionChart, WeightChart } from "@/components/Charts";
import { Section } from "@/components/Section";
import { useBodyMetrics, useWorkoutLogs } from "@/lib/data";

export default function ProgressPage() {
  const { data: metrics = [] } = useBodyMetrics();
  const { data: logs = [] } = useWorkoutLogs();
  const latest = [...metrics].reverse().find((metric) => metric.weight_kg !== null)?.weight_kg ?? 84;
  const first = metrics.find((metric) => metric.weight_kg !== null)?.weight_kg ?? 84;
  const lost = Math.max(0, first - latest);
  const avg = logs.length ? Math.round(logs.reduce((sum, log) => sum + log.completion_pct, 0) / logs.length) : 0;
  const target = 72;
  const start = 84;
  const totalTargetLoss = Math.max(start - target, 1);
  const progressPct = Math.min(100, Math.max(0, Math.round(((start - latest) / totalTargetLoss) * 100)));
  const remaining = Math.max(0, latest - target);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="progress-hero">
          <div className="page-header">
            <div className="eyebrow">Progress</div>
            <h1 className="page-title mt-3">Track steady change.</h1>
            <p className="page-copy mt-2">
              Track the 72 kg milestone without rewarding unsafe speed. The goal is clean consistency, not crash dieting.
            </p>
          </div>
          <aside className="target-module">
            <div className="target-module-head">
              <span>72 kg target line</span>
              <strong className="display">{progressPct}%</strong>
            </div>
            <div className="target-rail" style={{ "--target-pct": `${progressPct}%` } as CSSProperties}>
              <span />
            </div>
            <div className="target-readouts">
              <div><span>Current</span><strong>{latest.toFixed(1)} kg</strong></div>
              <div><span>Remaining</span><strong>{remaining.toFixed(1)} kg</strong></div>
              <div><span>Lost</span><strong>{lost.toFixed(1)} kg</strong></div>
            </div>
          </aside>
        </div>

        <div className="metric-grid">
          <div className="metric-card"><span>Current weight</span><strong>{latest.toFixed(1)} kg</strong></div>
          <div className="metric-card"><span>Sessions</span><strong>{logs.length}</strong></div>
          <div className="metric-card"><span>Average completion</span><strong>{avg}%</strong></div>
          <div className="metric-card"><span>Weight lost</span><strong>{lost.toFixed(1)} kg</strong></div>
        </div>

        <Section label="Body signal">
          <div className="signal-board">
            <div>
              <span>Waist</span>
              <strong>{metrics.findLast((metric) => metric.waist_cm !== null)?.waist_cm?.toFixed(1) ?? "--"} cm</strong>
            </div>
            <div>
              <span>Hips</span>
              <strong>{metrics.findLast((metric) => metric.hips_cm !== null)?.hips_cm?.toFixed(1) ?? "--"} cm</strong>
            </div>
            <div>
              <span>Thigh focus</span>
              <strong>{metrics.findLast((metric) => metric.thigh_cm !== null)?.thigh_cm?.toFixed(1) ?? "--"} cm</strong>
            </div>
            <div>
              <span>Rule</span>
              <strong>2-3 kg / month max</strong>
            </div>
          </div>
        </Section>

        <Section label="90-day weight">
          <div className="terminal-card chart-frame p-3">
            <WeightChart metrics={metrics} height={300} />
          </div>
        </Section>

        <div className="grid gap-6 lg:grid-cols-2">
          <Section label="Body measurements">
            <div className="terminal-card chart-frame p-3">
              <MeasurementChart metrics={metrics} />
            </div>
          </Section>
          <Section label="Monthly completion">
            <div className="terminal-card chart-frame p-3">
              <MonthlyCompletionChart logs={logs} />
            </div>
          </Section>
        </div>

        <Section label="Progress photos">
          <div className="terminal-card photo-console p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {["front", "side", "back"].map((angle, index) => (
                <button key={angle} className="photo-bay" type="button">
                  <span className="photo-index">0{index + 1}</span>
                  <span className="flex flex-col items-center gap-2 uppercase">
                    <Camera size={22} />
                    Upload {angle}
                  </span>
                  <Upload size={14} />
                </button>
              ))}
            </div>
            <p className="mt-4 text-[10px] uppercase tracking-[2px] text-[var(--dim)]">
              Photo uploads are ready for a storage provider when you choose to enable one.
            </p>
          </div>
        </Section>
      </div>
    </AppShell>
  );
}
