"use client";

import type { CSSProperties } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BodyMetric, WorkoutLog } from "@/types/fitos";

type TooltipItem = {
  color?: string;
  dataKey?: string | number;
  name?: string | number;
  value?: string | number;
};

type ChartTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: TooltipItem[];
  unit?: string;
  labels?: Record<string, string>;
};

export function WeightChart({ metrics, height = 220 }: { metrics: BodyMetric[]; height?: number }) {
  const data = metrics
    .filter((item) => item.weight_kg !== null)
    .slice(-90)
    .map((item) => ({ ...item, chart_date: formatShortDate(item.log_date) }));
  if (data.length === 0) return <EmptyChart height={height} title="No weight entries yet" body="Log your weight after a workout to see your progress toward 72 kg." />;
  return (
    <div className="fit-chart h-full min-h-[220px] w-full">
      <ChartHud title="Weight trajectory" meta={`${data.length} points / target 72 kg`} accent="var(--green)" />
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 16, right: 10, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--brd)" strokeDasharray="3 9" vertical={false} />
          <XAxis dataKey="chart_date" axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <YAxis domain={["dataMin - 2", "dataMax + 2"]} axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <Tooltip content={<ChartTooltip unit=" kg" labels={{ weight_kg: "Weight" }} />} cursor={{ stroke: "var(--cyan)", strokeDasharray: "4 6" }} />
          <ReferenceLine y={72} stroke="var(--purple)" strokeDasharray="6 6" label={{ value: "72 kg target", fill: "var(--purple)", fontSize: 10, position: "insideTopRight" }} />
          <Line type="monotone" dataKey="weight_kg" name="Weight" stroke="var(--green)" strokeWidth={3} dot={false} activeDot={{ r: 5, stroke: "var(--bg)", strokeWidth: 2, fill: "var(--green)" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MeasurementChart({ metrics }: { metrics: BodyMetric[] }) {
  const data = metrics
    .filter((item) => item.waist_cm !== null || item.hips_cm !== null || item.thigh_cm !== null)
    .slice(-90)
    .map((item) => ({ ...item, chart_date: formatShortDate(item.log_date) }));
  if (data.length === 0) return <EmptyChart height={260} title="No measurements yet" body="Add waist, hips, and thigh measurements after your next workout." />;
  return (
    <div className="fit-chart">
      <ChartHud title="Body signal stack" meta="Waist / hips / thigh" accent="var(--pink)" />
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--brd)" strokeDasharray="3 9" vertical={false} />
          <XAxis dataKey="chart_date" axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <Tooltip content={<ChartTooltip unit=" cm" labels={{ waist_cm: "Waist", hips_cm: "Hips", thigh_cm: "Thigh" }} />} cursor={{ stroke: "var(--cyan)", strokeDasharray: "4 6" }} />
          <Line type="monotone" dataKey="waist_cm" name="Waist" stroke="var(--pink)" strokeWidth={3} dot={false} activeDot={{ r: 4, fill: "var(--pink)" }} />
          <Line type="monotone" dataKey="hips_cm" name="Hips" stroke="var(--purple)" strokeWidth={3} dot={false} activeDot={{ r: 4, fill: "var(--purple)" }} />
          <Line type="monotone" dataKey="thigh_cm" name="Thigh" stroke="var(--green)" strokeWidth={3} dot={false} activeDot={{ r: 4, fill: "var(--green)" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyCompletionChart({ logs }: { logs: WorkoutLog[] }) {
  const byMonth = logs.reduce<Record<string, { month: string; pct: number; count: number }>>((acc, log) => {
    const month = log.log_date.slice(0, 7);
    acc[month] = acc[month] ?? { month, pct: 0, count: 0 };
    acc[month].pct += log.completion_pct;
    acc[month].count += 1;
    return acc;
  }, {});
  const data = Object.values(byMonth).map((item) => ({
    month: item.month,
    completion: Math.round(item.pct / Math.max(item.count, 1)),
  })).sort((a, b) => a.month.localeCompare(b.month));
  if (data.length === 0) return <EmptyChart height={240} title="No completed workouts yet" body="Your monthly summary will appear after the first saved session." />;
  return (
    <div className="fit-chart">
      <ChartHud title="Monthly lock-in" meta="Average completion %" accent="var(--purple)" />
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--brd)" strokeDasharray="3 9" vertical={false} />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "var(--dim)", fontSize: 10 }} />
          <Tooltip content={<ChartTooltip unit="%" labels={{ completion: "Completion" }} />} cursor={{ fill: "rgba(34, 247, 255, 0.08)" }} />
          <ReferenceLine y={85} stroke="var(--green)" strokeDasharray="5 7" label={{ value: "85% lock", fill: "var(--green)", fontSize: 10, position: "insideTopRight" }} />
          <Bar dataKey="completion" name="Completion" fill="var(--purple)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartHud({ title, meta, accent }: { title: string; meta: string; accent: string }) {
  return (
    <div className="chart-hud" style={{ "--chart-accent": accent } as CSSProperties}>
      <span>{title}</span>
      <strong>{meta}</strong>
    </div>
  );
}

function ChartTooltip({ active, label, payload = [], unit = "", labels = {} }: ChartTooltipProps) {
  if (!active || payload.length === 0) return null;
  return (
    <div className="chart-tooltip">
      <span>{label}</span>
      {payload.map((item) => {
        const key = String(item.dataKey ?? item.name ?? "");
        const value = item.value ?? "--";
        return (
          <div key={key}>
            <i style={{ background: item.color ?? "var(--green)" }} />
            <strong>{labels[key] ?? key}</strong>
            <em>{value}{unit}</em>
          </div>
        );
      })}
    </div>
  );
}

function EmptyChart({ height, title, body }: { height: number; title: string; body: string }) {
  return (
    <div className="empty-chart" style={{ minHeight: height }}>
      <div className="empty-chart-signal" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => <span key={index} />)}
      </div>
      <div>
        <span className="display">{title}</span>
        <p>{body}</p>
      </div>
    </div>
  );
}

function formatShortDate(value: string) {
  const [, month = "", day = ""] = value.split("-");
  return `${month}/${day}`;
}
