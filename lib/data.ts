"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DEMO_EXERCISES } from "@/lib/demoData";
import { withExerciseMedia } from "@/lib/exerciseMedia";
import { formatDateKey } from "@/lib/workoutPlan";
import type { BodyMetric, Exercise, Profile, WorkoutLog, WorkoutMode, WorkoutType } from "@/types/fitos";

const STORAGE_KEY = "fitos.local.v2";

type LocalDb = {
  profile: Profile;
  workout_logs: WorkoutLog[];
  body_metrics: BodyMetric[];
};

type LocalBackup = {
  format: "fitos-local-backup";
  version: 2;
  exported_at: string;
  data: LocalDb;
};

const DEFAULT_PROFILE: Profile = {
  id: "local-athlete",
  name: "Athlete",
  height_cm: 170,
  start_weight: 84,
  target_weight: 72,
  default_mode: "home",
  home_equipment: ["none"],
  start_date: formatDateKey(new Date()),
  created_at: new Date().toISOString(),
};

function defaultDb(): LocalDb {
  return {
    profile: DEFAULT_PROFILE,
    workout_logs: [],
    body_metrics: [],
  };
}

function readDb(): LocalDb {
  if (typeof window === "undefined") return defaultDb();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultDb();
  try {
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    return {
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
      workout_logs: parsed.workout_logs ?? [],
      body_metrics: parsed.body_metrics ?? [],
    };
  } catch {
    return defaultDb();
  }
}

function writeDb(db: LocalDb) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || typeof value === "number";
}

function isProfile(value: unknown): value is Profile {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.height_cm === "number" &&
    typeof value.start_weight === "number" &&
    typeof value.target_weight === "number" &&
    (value.default_mode === "gym" || value.default_mode === "home") &&
    Array.isArray(value.home_equipment) &&
    value.home_equipment.every((item) => typeof item === "string") &&
    typeof value.start_date === "string" &&
    typeof value.created_at === "string"
  );
}

function isWorkoutLog(value: unknown): value is WorkoutLog {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.user_id === "string" &&
    typeof value.log_date === "string" &&
    (value.session_type === "lower_cardio" ||
      value.session_type === "full_hiit" ||
      value.session_type === "steady_core" ||
      value.session_type === "rest") &&
    (value.mode === "gym" || value.mode === "home") &&
    isRecord(value.exercises_completed) &&
    Object.values(value.exercises_completed).every((item) => typeof item === "boolean") &&
    typeof value.completion_pct === "number" &&
    isNullableNumber(value.duration_mins) &&
    isNullableNumber(value.body_weight) &&
    (value.notes === null || typeof value.notes === "string") &&
    typeof value.created_at === "string"
  );
}

function isBodyMetric(value: unknown): value is BodyMetric {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.user_id === "string" &&
    typeof value.log_date === "string" &&
    isNullableNumber(value.weight_kg) &&
    isNullableNumber(value.waist_cm) &&
    isNullableNumber(value.hips_cm) &&
    isNullableNumber(value.thigh_cm) &&
    typeof value.created_at === "string"
  );
}

function isLocalDb(value: unknown): value is LocalDb {
  if (!isRecord(value)) return false;
  return (
    isProfile(value.profile) &&
    Array.isArray(value.workout_logs) &&
    value.workout_logs.every(isWorkoutLog) &&
    Array.isArray(value.body_metrics) &&
    value.body_metrics.every(isBodyMetric)
  );
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function exportLocalData() {
  const backup: LocalBackup = {
    format: "fitos-local-backup",
    version: 2,
    exported_at: new Date().toISOString(),
    data: readDb(),
  };
  return JSON.stringify(backup, null, 2);
}

export function importLocalData(raw: string) {
  const parsed: unknown = JSON.parse(raw);
  const candidate = isRecord(parsed) && parsed.format === "fitos-local-backup" ? parsed.data : parsed;
  if (!isLocalDb(candidate)) {
    throw new Error("This file is not a valid FitOS backup.");
  }
  writeDb(candidate);
  return candidate;
}

export function resetLocalData() {
  const db = defaultDb();
  writeDb(db);
  return db;
}

type SessionPayload = {
  user: (Profile & { email: string }) | null;
  mode: "database" | "guest";
};

async function readResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(body.error ?? "FitOS request failed.");
  }
  return body as T;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  return readResponse<T>(
    await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    }),
  );
}

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async (): Promise<SessionPayload> => fetchJson<SessionPayload>("/api/auth/session"),
  });
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async (): Promise<Profile> => {
      const response = await fetch("/api/profile");
      if (response.status === 401) return DEFAULT_PROFILE;
      return readResponse<Profile>(response);
    },
  });
}

export function useExercises() {
  return useQuery({
    queryKey: ["exercises"],
    queryFn: async (): Promise<Exercise[]> => DEMO_EXERCISES.map(withExerciseMedia),
  });
}

export function useWorkoutLogs() {
  return useQuery({
    queryKey: ["workout_logs"],
    queryFn: async (): Promise<WorkoutLog[]> => {
      const response = await fetch("/api/workout-logs");
      if (response.status === 401) return [];
      return readResponse<WorkoutLog[]>(response);
    },
  });
}

export function useBodyMetrics() {
  return useQuery({
    queryKey: ["body_metrics"],
    queryFn: async (): Promise<BodyMetric[]> => {
      const response = await fetch("/api/body-metrics");
      if (response.status === 401) return [];
      return readResponse<BodyMetric[]>(response);
    },
  });
}

export function useSaveWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      session_type: WorkoutType;
      mode: WorkoutMode;
      exercises_completed: Record<string, boolean>;
      completion_pct: number;
      duration_mins: number;
      body_weight: number | null;
      notes: string | null;
      metric: Omit<Partial<BodyMetric>, "id" | "user_id" | "created_at" | "log_date">;
    }) => {
      return fetchJson<{ ok: true }>("/api/workouts/save", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workout_logs"] });
      await queryClient.invalidateQueries({ queryKey: ["body_metrics"] });
    },
  });
}

export async function registerWithEmail(payload: {
  email: string;
  password: string;
  name: string;
  height_cm: number;
  start_weight: number;
  target_weight: number;
  default_mode: WorkoutMode;
  home_equipment: string[];
}) {
  return fetchJson<{ user: Profile & { email: string } }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function signInWithEmail(email: string, password: string) {
  return fetchJson<{ user: Profile & { email: string } }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function signOut() {
  return fetchJson<{ ok: true }>("/api/auth/logout", { method: "POST" });
}

export async function updateProfile(
  payload: Partial<Pick<Profile, "name" | "height_cm" | "start_weight" | "target_weight" | "default_mode" | "home_equipment">>,
) {
  return fetchJson<Profile>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
