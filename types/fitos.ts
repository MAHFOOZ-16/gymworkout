export type WorkoutType = "lower_cardio" | "full_hiit" | "steady_core" | "rest";
export type WorkoutMode = "gym" | "home";

export type Profile = {
  id: string;
  name: string;
  height_cm: number;
  start_weight: number;
  target_weight: number;
  default_mode: WorkoutMode;
  home_equipment: string[];
  start_date: string;
  created_at: string;
};

export type WorkoutLog = {
  id: string;
  user_id: string;
  log_date: string;
  session_type: WorkoutType;
  mode: WorkoutMode;
  exercises_completed: Record<string, boolean>;
  completion_pct: number;
  duration_mins: number | null;
  body_weight: number | null;
  notes: string | null;
  created_at: string;
};

export type BodyMetric = {
  id: string;
  user_id: string;
  log_date: string;
  weight_kg: number | null;
  waist_cm: number | null;
  hips_cm: number | null;
  thigh_cm: number | null;
  created_at: string;
};

export type ProgressPhoto = {
  id: string;
  user_id: string;
  photo_date: string;
  angle: "front" | "side" | "back" | string | null;
  storage_path: string | null;
  created_at: string;
};

export type Exercise = {
  id: string;
  name: string;
  target_muscle: string | null;
  session_type: Exclude<WorkoutType, "rest"> | null;
  sets: number | null;
  reps: string | null;
  mode: "gym" | "home" | "both";
  gym_weight: string | null;
  home_weight: string | null;
  home_replaces: string | null;
  posture_cues: string[] | null;
  media_type?: "video" | "gif" | "youtube" | "image" | "model" | null;
  media_url?: string | null;
  poster_url?: string | null;
  media_credit?: string | null;
  gif_url: string | null;
  is_same_at_home: boolean;
};

export type WorkoutDay = {
  label: string;
  type: WorkoutType;
  col: string;
  emoji: string;
  isRest: boolean;
};
