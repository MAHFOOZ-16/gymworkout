import type { BodyMetric, Exercise, WorkoutLog, WorkoutMode, WorkoutType } from "@/types/fitos";
import { formatDateKey, TRAINING_DAYS } from "@/lib/workoutPlan";

export const DEMO_EXERCISES: Exercise[] = [
  { id: "stairmaster_glute_climb", name: "Stairmaster glute climb", target_muscle: "Glutes + thighs", session_type: "lower_cardio", sets: 1, reps: "25 min", mode: "gym", gym_weight: "Stairmaster level 6-8", home_weight: null, home_replaces: null, posture_cues: ["Stand tall and keep light hands on rails", "Drive through the full foot, not only toes", "Keep knees tracking forward", "Avoid leaning your body weight into the handles"], gif_url: null, is_same_at_home: false },
  { id: "incline_treadmill_lower", name: "Incline treadmill walk", target_muscle: "Glutes + fat burn", session_type: "lower_cardio", sets: 1, reps: "10 min", mode: "gym", gym_weight: "Incline 8-10, speed 5-6", home_weight: null, home_replaces: null, posture_cues: ["Keep chest tall", "Short strong steps", "Do not hold the rails unless needed for balance", "Keep breathing controlled"], gif_url: null, is_same_at_home: false },
  { id: "elliptical_resistance_climb", name: "Elliptical resistance climb", target_muscle: "Legs + low impact cardio", session_type: "lower_cardio", sets: 1, reps: "10 min", mode: "gym", gym_weight: "Moderate-high resistance", home_weight: null, home_replaces: null, posture_cues: ["Push through heels", "Keep hips level", "Use handles lightly", "Stay smooth and steady"], gif_url: null, is_same_at_home: false },
  { id: "box_stepups_lower", name: "Box step-ups fast pace", target_muscle: "Glutes + cardio", session_type: "lower_cardio", sets: 3, reps: "40 sec each leg", mode: "gym", gym_weight: "Bodyweight / box", home_weight: null, home_replaces: null, posture_cues: ["Plant full foot on the box", "Drive through the working heel", "Stand fully tall at the top", "Step down with control"], gif_url: null, is_same_at_home: false },
  { id: "bike_climb_finisher", name: "Cycling climb finisher", target_muscle: "Legs + cardio", session_type: "lower_cardio", sets: 1, reps: "5 min", mode: "gym", gym_weight: "Heavy resistance", home_weight: null, home_replaces: null, posture_cues: ["Keep cadence strong", "Add resistance without losing form", "Brace core", "Finish hard but controlled"], gif_url: null, is_same_at_home: false },
  { id: "home_jump_squats_lower", name: "Jump squats", target_muscle: "Glutes + cardio", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Stairmaster glute climb", posture_cues: ["Squat to a strong range", "Explode up", "Land softly with knees bent", "Keep reps clean"], gif_url: null, is_same_at_home: false },
  { id: "home_walking_lunges_lower", name: "Walking lunges", target_muscle: "Quads + glutes", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Box step-ups fast pace", posture_cues: ["Long step forward", "Front foot flat", "Back knee lowers toward floor", "Push through front heel"], gif_url: null, is_same_at_home: false },
  { id: "home_sumo_pulses", name: "Sumo squat pulses", target_muscle: "Inner thighs", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Elliptical resistance climb", posture_cues: ["Wide stance", "Toes slightly out", "Stay low through the pulse", "Keep knees pressing outward"], gif_url: null, is_same_at_home: false },
  { id: "home_glute_bridge_hold", name: "Glute bridge hold", target_muscle: "Glutes", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Cycling climb finisher", posture_cues: ["Feet hip-width", "Drive hips up", "Squeeze glutes hard", "Keep ribs down"], gif_url: null, is_same_at_home: false },
  { id: "home_donkey_kicks_lower", name: "Donkey kicks", target_muscle: "Glutes", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Stairmaster glute climb", posture_cues: ["Hands under shoulders", "Drive heel upward", "Do not rotate hips", "Move with control"], gif_url: null, is_same_at_home: false },
  { id: "home_lateral_hops_lower", name: "Lateral hops", target_muscle: "Outer thighs + cardio", session_type: "lower_cardio", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Incline treadmill walk", posture_cues: ["Hop side to side", "Land softly", "Keep knees bent", "Use arms for balance"], gif_url: null, is_same_at_home: false },
  { id: "home_wall_sit_lower", name: "Wall sit", target_muscle: "Quads", session_type: "lower_cardio", sets: 3, reps: "45 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Cycling climb finisher", posture_cues: ["Back flat against wall", "Thighs near parallel", "Knees over ankles", "Hold steady"], gif_url: null, is_same_at_home: false },

  { id: "rowing_machine_hiit", name: "Rowing machine", target_muscle: "Full body cardio", session_type: "full_hiit", sets: 3, reps: "3 min max effort", mode: "gym", gym_weight: "Machine", home_weight: null, home_replaces: null, posture_cues: ["Push with legs first", "Lean back slightly", "Pull handle to lower ribs", "Return arms, body, then legs"], gif_url: null, is_same_at_home: false },
  { id: "jump_rope_hiit", name: "Jump rope", target_muscle: "Cardio + coordination", session_type: "full_hiit", sets: 3, reps: "2 min", mode: "gym", gym_weight: "Rope", home_weight: null, home_replaces: null, posture_cues: ["Small quick jumps", "Keep elbows near ribs", "Land softly", "Stay relaxed through shoulders"], gif_url: null, is_same_at_home: false },
  { id: "box_stepups_hiit", name: "Box step-ups fast pace", target_muscle: "Glutes + cardio", session_type: "full_hiit", sets: 3, reps: "40 sec each leg", mode: "gym", gym_weight: "Bodyweight / box", home_weight: null, home_replaces: null, posture_cues: ["Full foot on box", "Drive through heel", "Alternate legs quickly", "Keep torso upright"], gif_url: null, is_same_at_home: false },
  { id: "burpees_gym_hiit", name: "Burpees", target_muscle: "Full body", session_type: "full_hiit", sets: 3, reps: "40 sec", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Step or jump to plank", "Brace core", "Stand or jump tall", "Keep pace sustainable"], gif_url: null, is_same_at_home: false },
  { id: "battle_ropes_hiit", name: "Battle ropes", target_muscle: "Arms + cardio", session_type: "full_hiit", sets: 3, reps: "30 sec", mode: "gym", gym_weight: "Ropes", home_weight: null, home_replaces: null, posture_cues: ["Athletic stance", "Brace core", "Move arms fast", "Keep shoulders down"], gif_url: null, is_same_at_home: false },
  { id: "mountain_climbers_gym_hiit", name: "Mountain climbers", target_muscle: "Core + cardio", session_type: "full_hiit", sets: 3, reps: "40 sec", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["High plank", "Wrists under shoulders", "Drive knees forward", "Keep hips level"], gif_url: null, is_same_at_home: false },
  { id: "cycling_sprint_hiit", name: "Cycling sprint", target_muscle: "Legs + cardio", session_type: "full_hiit", sets: 1, reps: "5 min all-out", mode: "gym", gym_weight: "Bike", home_weight: null, home_replaces: null, posture_cues: ["Build speed over 30 sec", "Keep hips stable", "Breathe hard but steady", "Finish strong"], gif_url: null, is_same_at_home: false },
  { id: "home_burpees_hiit", name: "Burpees", target_muscle: "Full body", session_type: "full_hiit", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Rowing machine", posture_cues: ["Step down if needed", "Brace plank", "Stand tall", "Keep moving"], gif_url: null, is_same_at_home: false },
  { id: "home_high_knees_hiit", name: "High knees", target_muscle: "Cardio", session_type: "full_hiit", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Jump rope", posture_cues: ["Knees above hip line if possible", "Pump arms", "Stay light on feet", "Keep posture tall"], gif_url: null, is_same_at_home: false },
  { id: "home_mountain_climbers_hiit", name: "Mountain climbers", target_muscle: "Core + cardio", session_type: "full_hiit", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Battle ropes", posture_cues: ["High plank", "Fast controlled knees", "Keep hips low", "Exhale with each drive"], gif_url: null, is_same_at_home: false },
  { id: "home_jump_squats_hiit", name: "Jump squats", target_muscle: "Legs + cardio", session_type: "full_hiit", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Box step-ups fast pace", posture_cues: ["Squat cleanly", "Explode up", "Land softly", "Reset stance"], gif_url: null, is_same_at_home: false },
  { id: "home_lateral_hops_hiit", name: "Lateral hops", target_muscle: "Cardio", session_type: "full_hiit", sets: 4, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Cycling sprint", posture_cues: ["Hop side to side", "Keep knees soft", "Use arms", "Wider hops increase intensity"], gif_url: null, is_same_at_home: false },
  { id: "home_plank_dog_hiit", name: "Plank to downward dog", target_muscle: "Core + stretch", session_type: "full_hiit", sets: 3, reps: "10", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Mountain climbers", posture_cues: ["Start in plank", "Push hips back", "Return with control", "Keep shoulders active"], gif_url: null, is_same_at_home: false },
  { id: "home_bicycle_crunch_hiit", name: "Bicycle crunches", target_muscle: "Core", session_type: "full_hiit", sets: 3, reps: "20", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Burpees", posture_cues: ["Rotate shoulder toward opposite knee", "Keep low back controlled", "Move steadily", "Do not pull neck"], gif_url: null, is_same_at_home: false },

  { id: "treadmill_incline_steady", name: "Treadmill incline walk", target_muscle: "Glutes + fat burn", session_type: "steady_core", sets: 1, reps: "20 min", mode: "gym", gym_weight: "Incline 8-10, speed 5-6", home_weight: null, home_replaces: null, posture_cues: ["Tall posture", "Light hands only", "Steady breathing", "Maintain incline without rushing"], gif_url: null, is_same_at_home: false },
  { id: "elliptical_steady", name: "Elliptical", target_muscle: "Full body low impact", session_type: "steady_core", sets: 1, reps: "15 min", mode: "gym", gym_weight: "Moderate resistance", home_weight: null, home_replaces: null, posture_cues: ["Smooth pace", "Push and pull handles", "Keep hips centered", "Stay in zone 2"], gif_url: null, is_same_at_home: false },
  { id: "cycling_steady", name: "Stationary cycling", target_muscle: "Legs + cardio", session_type: "steady_core", sets: 1, reps: "10 min", mode: "gym", gym_weight: "Bike", home_weight: null, home_replaces: null, posture_cues: ["Steady cadence", "Moderate resistance", "Relax shoulders", "Keep breathing even"], gif_url: null, is_same_at_home: false },
  { id: "plank_steady", name: "Plank", target_muscle: "Core", session_type: "steady_core", sets: 3, reps: "45 sec", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Elbows under shoulders", "Straight line from head to heels", "Squeeze glutes", "Breathe slowly"], gif_url: null, is_same_at_home: false },
  { id: "leg_raises_steady", name: "Leg raises", target_muscle: "Lower core", session_type: "steady_core", sets: 3, reps: "12", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Press low back down", "Lower legs slowly", "Stop before arching", "Use control"], gif_url: null, is_same_at_home: false },
  { id: "russian_twists_steady", name: "Russian twists", target_muscle: "Obliques", session_type: "steady_core", sets: 3, reps: "20", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Lean back with straight spine", "Rotate shoulders", "Tap side to side", "Keep core braced"], gif_url: null, is_same_at_home: false },
  { id: "dead_bug_steady", name: "Dead bug", target_muscle: "Deep core", session_type: "steady_core", sets: 3, reps: "10 each side", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Low back stays down", "Move opposite arm and leg", "Go slow", "Exhale as leg extends"], gif_url: null, is_same_at_home: false },
  { id: "superman_hold_steady", name: "Superman hold", target_muscle: "Lower back + glutes", session_type: "steady_core", sets: 3, reps: "12", mode: "gym", gym_weight: "Bodyweight", home_weight: null, home_replaces: null, posture_cues: ["Lift chest and legs gently", "Squeeze glutes", "Keep neck long", "Lower with control"], gif_url: null, is_same_at_home: false },
  { id: "home_zumba_steady", name: "Zumba / aerobics YouTube", target_muscle: "Full body cardio", session_type: "steady_core", sets: 1, reps: "30 min", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Treadmill incline walk", posture_cues: ["Pick a video you can finish", "Keep moving", "Modify jumps when needed", "Stay hydrated"], gif_url: null, is_same_at_home: false },
  { id: "home_jumping_jacks_steady", name: "Jumping jacks", target_muscle: "Active recovery cardio", session_type: "steady_core", sets: 3, reps: "40 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Elliptical", posture_cues: ["Land softly", "Keep rhythm", "Modify with step-outs", "Relax shoulders"], gif_url: null, is_same_at_home: false },
  { id: "home_skaters_steady", name: "Skaters", target_muscle: "Lateral cardio + glutes", session_type: "steady_core", sets: 3, reps: "30 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Stationary cycling", posture_cues: ["Push side to side", "Land softly", "Keep chest up", "Control balance"], gif_url: null, is_same_at_home: false },
  { id: "home_plank_steady", name: "Plank", target_muscle: "Core", session_type: "steady_core", sets: 3, reps: "45 sec", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Plank", posture_cues: ["Elbows under shoulders", "Straight line", "Squeeze glutes", "Breathe"], gif_url: null, is_same_at_home: false },
  { id: "home_leg_raises_steady", name: "Leg raises", target_muscle: "Lower core", session_type: "steady_core", sets: 3, reps: "12", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Leg raises", posture_cues: ["Low back down", "Lower with control", "Avoid swinging", "Stop before arching"], gif_url: null, is_same_at_home: false },
  { id: "home_russian_twists_steady", name: "Russian twists", target_muscle: "Obliques", session_type: "steady_core", sets: 3, reps: "20", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Russian twists", posture_cues: ["Lean back", "Rotate shoulders", "Tap each side", "Keep spine long"], gif_url: null, is_same_at_home: false },
  { id: "home_superman_hold_steady", name: "Superman hold", target_muscle: "Lower back + glutes", session_type: "steady_core", sets: 3, reps: "12", mode: "home", gym_weight: null, home_weight: "Bodyweight", home_replaces: "Superman hold", posture_cues: ["Lift gently", "Squeeze glutes", "Keep neck neutral", "Lower slowly"], gif_url: null, is_same_at_home: false },
];

function sessionForDay(dow: number): WorkoutType {
  if (dow === 1) return "lower_cardio";
  if (dow === 3) return "full_hiit";
  if (dow === 5) return "steady_core";
  return "rest";
}

export const DEMO_LOGS: WorkoutLog[] = Array.from({ length: 56 }, (_, index) => {
  const d = new Date();
  d.setDate(d.getDate() - index - 1);
  const dow = d.getDay();
  const sessionType = sessionForDay(dow);
  const mode: WorkoutMode = index % 3 === 0 ? "home" : "gym";
  return {
    id: `demo-${index}`,
    user_id: "demo",
    log_date: formatDateKey(d),
    session_type: sessionType,
    mode,
    exercises_completed: {},
    completion_pct: TRAINING_DAYS.includes(dow as 1 | 3 | 5) && index % 8 !== 0 ? 85 + (index % 2) * 10 : 0,
    duration_mins: sessionType === "steady_core" ? 58 : sessionType === "full_hiit" ? 55 : 45,
    body_weight: index % 6 === 0 ? 82.8 + index * 0.035 : null,
    notes: null,
    created_at: new Date().toISOString(),
  };
}).filter((log) => log.completion_pct > 0);

export const DEMO_METRICS: BodyMetric[] = Array.from({ length: 18 }, (_, index) => {
  const d = new Date();
  d.setDate(d.getDate() - (17 - index) * 5);
  return {
    id: `metric-${index}`,
    user_id: "demo",
    log_date: formatDateKey(d),
    weight_kg: 84 - index * 0.12,
    waist_cm: 86 - index * 0.18,
    hips_cm: 108 - index * 0.08,
    thigh_cm: 63 - index * 0.1,
    created_at: new Date().toISOString(),
  };
});
