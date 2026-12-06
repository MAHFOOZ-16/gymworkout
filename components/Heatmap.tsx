import { lastNDays } from "@/lib/workoutPlan";
import type { WorkoutLog } from "@/types/fitos";

type HeatCell = {
  day: string;
  date: Date;
  log: WorkoutLog | undefined;
  rest: boolean;
  state: "gym" | "home" | "missed" | "rest";
};

export function Heatmap({ logs }: { logs: WorkoutLog[] }) {
  const cells: HeatCell[] = lastNDays(60).map((day) => {
    const log = logs.find((item) => item.log_date === day);
    const date = new Date(day);
    const rest = date.getDay() === 0 || date.getDay() === 6;
    return {
      day,
      date,
      log,
      rest,
      state: log ? log.mode : rest ? "rest" : "missed",
    };
  });
  const logged = cells.filter((cell) => cell.log).length;
  const gym = cells.filter((cell) => cell.state === "gym").length;
  const home = cells.filter((cell) => cell.state === "home").length;
  const missed = cells.filter((cell) => cell.state === "missed").length;
  const trainingDays = cells.filter((cell) => !cell.rest).length || 1;
  const signal = Math.round((logged / trainingDays) * 100);

  return (
    <div className="consistency-matrix">
      <div className="matrix-head">
        <div>
          <span>60-day signal</span>
          <strong className="display">{signal}%</strong>
        </div>
        <div className="matrix-readouts">
          <span><b>{logged}</b> logged</span>
          <span><b>{gym}</b> gym</span>
          <span><b>{home}</b> home</span>
          <span><b>{missed}</b> missed</span>
        </div>
      </div>

      <div className="matrix-grid" aria-label="60 day workout consistency signal">
        {cells.map((cell) => (
          <span
            key={cell.day}
            className={`matrix-cell is-${cell.state}`}
            title={`${cell.day}${cell.log ? ` - ${cell.log.mode} - ${cell.log.completion_pct}%` : cell.rest ? " - rest" : " - missed"}`}
            aria-label={`${cell.day}: ${cell.log ? `${cell.log.mode} workout ${cell.log.completion_pct}% complete` : cell.rest ? "rest day" : "missed"}`}
          />
        ))}
      </div>

      <div className="matrix-footer">
        <div className="matrix-legend">
          <span className="is-gym">Gym</span>
          <span className="is-home">Home</span>
          <span className="is-missed">Missed</span>
          <span className="is-rest">Rest</span>
        </div>
        <p>Rest days are transparent. Training-day gaps stay visible so the recovery system has a clean signal.</p>
      </div>
    </div>
  );
}
