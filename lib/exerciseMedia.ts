import type { Exercise } from "@/types/fitos";

export type ExerciseMedia = {
  media_type: "video" | "gif" | "youtube";
  media_url: string;
  fallback_url: string;
  poster_url: string;
  media_credit: string;
};

const SHARED_MEDIA_IDS: Record<string, string> = {
  home_burpees_hiit: "burpees_gym_hiit",
  home_jump_squats_hiit: "home_jump_squats_hiit 2",
  home_leg_raises_steady: "leg_raises_steady",
  home_mountain_climbers_hiit: "mountain_climbers_gym_hiit",
  home_plank_steady: "plank_steady",
  home_russian_twists_steady: "russian_twists_steady",
  home_superman_hold_steady: "superman_hold_steady",
};

const EXTERNAL_MEDIA: Record<string, ExerciseMedia> = {
  home_zumba_steady: {
    media_type: "youtube",
    media_url: "https://www.youtube.com/embed/enYITYwvPAQ",
    fallback_url: "",
    poster_url: "",
    media_credit: "YouTube workout reference",
  },
};

export function getExerciseMedia(exercise: Pick<Exercise, "id" | "gif_url" | "media_type" | "media_url" | "poster_url" | "media_credit">): ExerciseMedia {
  const external = EXTERNAL_MEDIA[exercise.id];
  if (external && (!exercise.media_url || exercise.media_url === external.media_url) && !exercise.gif_url) {
    return {
      ...external,
      poster_url: exercise.poster_url ?? external.poster_url,
      media_credit: exercise.media_credit ?? external.media_credit,
    };
  }

  const mediaId = SHARED_MEDIA_IDS[exercise.id] ?? exercise.id;
  const base = `/exercise-media/${mediaId}`;
  const mediaUrl = exercise.media_url ?? exercise.gif_url ?? `${base}.mp4`;
  const isYoutube = exercise.media_type === "youtube" || mediaUrl.includes("youtube.com/embed/");
  const isGif = exercise.media_type === "gif" || mediaUrl.toLowerCase().endsWith(".gif");

  return {
    media_type: isYoutube ? "youtube" : isGif ? "gif" : "video",
    media_url: mediaUrl,
    fallback_url: isGif ? `${base}.mp4` : `${base}.gif`,
    poster_url: exercise.poster_url ?? "",
    media_credit: exercise.media_credit ?? "Local demo file",
  };
}

export function withExerciseMedia(exercise: Exercise): Exercise {
  const media = getExerciseMedia(exercise);
  return {
    ...exercise,
    media_type: exercise.media_type ?? media.media_type,
    media_url: exercise.media_url ?? media.media_url,
    poster_url: exercise.poster_url ?? media.poster_url,
    media_credit: exercise.media_credit ?? media.media_credit,
  };
}
