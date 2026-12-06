"use client";

import { AppShell } from "@/components/AppShell";
import { CardioReactor } from "@/components/CardioReactor";
import { Heatmap } from "@/components/Heatmap";
import { Section } from "@/components/Section";
import { WeekCircuit } from "@/components/WeekCircuit";
import { WeightChart } from "@/components/Charts";
import { useBodyMetrics, useWorkoutLogs } from "@/lib/data";
import { calcStreak } from "@/lib/streak";
import { formatDateKey, SESSION_META, todayPlan } from "@/lib/workoutPlan";

export default function DashboardPage() {
  const { data: logs = [], isLoading: logsLoading, error: logsError } = useWorkoutLogs();
  const { data: metrics = [], isLoading: metricsLoading } = useBodyMetrics();
  const today = todayPlan();
  const todayLog = logs.find((log) => log.log_date === formatDateKey(new Date()));
  const latestWeight = [...metrics].reverse().find((metric) => metric.weight_kg !== null)?.weight_kg;
  const streak = logsLoading ? "--" : calcStreak(logs);
  const completion = todayLog?.completion_pct ?? 0;
  const mode = todayLog?.mode ?? "home";
  const meta = SESSION_META[today.type];

  return (
    <AppShell>
      <div className="space-y-6">
        {logsError ? <div className="terminal-card-danger terminal-card p-4 text-[var(--pink)]">Could not load workout logs.</div> : null}

        <CardioReactor
          title={today.label}
          subtitle={today.isRest ? "Recovery day. Keep the body moving with an easy walk or mobility session." : meta.instructions}
          completion={completion}
          color={today.col}
          mode={mode}
          isRest={today.isRest}
          stats={[
            { label: "streak", value: streak, accent: "var(--green)" },
            { label: "sessions", value: logsLoading ? "--" : logs.length, accent: "var(--purple)" },
            { label: "weight", value: metricsLoading ? "--" : latestWeight ? `${latestWeight.toFixed(1)} KG` : "84 KG", accent: "var(--pink)" },
          ]}
        />

        <Section label="This week">
          <WeekCircuit activeType={today.type} />
        </Section>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <Section label="Consistency">
            <Heatmap logs={logs} />
          </Section>
          <Section label="Weight trend">
            <div className="terminal-card chart-frame p-3">
              <WeightChart metrics={metrics.slice(-60)} />
            </div>
          </Section>
        </div>
      </div>
    </AppShell>
  );
}
