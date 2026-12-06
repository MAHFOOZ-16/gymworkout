"use client";

import { useMemo, useRef, useState } from "react";
import { Maximize2, Pause, Play, Video } from "lucide-react";
import { getExerciseMedia } from "@/lib/exerciseMedia";
import type { Exercise } from "@/types/fitos";

type ExerciseDemoPlayerProps = {
  exercise: Exercise;
  isTreadmill: boolean;
  speed?: string | null;
  incline?: string | null;
};

type PlayerState = "primary" | "fallback" | "missing";

export function ExerciseDemoPlayer({ exercise, isTreadmill, speed, incline }: ExerciseDemoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaFrameRef = useRef<HTMLDivElement | null>(null);
  const media = useMemo(() => getExerciseMedia(exercise), [exercise]);
  const [playerState, setPlayerState] = useState<PlayerState>("primary");
  const [playing, setPlaying] = useState(true);

  const activeUrl = playerState === "primary" ? media.media_url : media.fallback_url;
  const activeType = media.media_type === "youtube" ? "youtube" : activeUrl.toLowerCase().endsWith(".gif") ? "gif" : "video";

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      await video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  async function openFullscreen() {
    const target = mediaFrameRef.current;
    if (!target?.requestFullscreen) return;
    await target.requestFullscreen();
  }

  function handleMediaError() {
    setPlayerState((current) => (current === "primary" && media.fallback_url ? "fallback" : "missing"));
  }

  return (
    <div className="demo-player">
      <div ref={mediaFrameRef} className="demo-media-frame">
        {playerState === "missing" ? (
          <DemoPending exercise={exercise} isTreadmill={isTreadmill} speed={speed} incline={incline} />
        ) : activeType === "youtube" ? (
          <iframe
            className="demo-media demo-media-embed"
            src={activeUrl}
            title={`${exercise.name} workout reference`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : activeType === "gif" ? (
          <img src={activeUrl} alt={`${exercise.name} exercise demonstration`} className="demo-media" onError={handleMediaError} />
        ) : (
          <video
            ref={videoRef}
            className="demo-media"
            src={activeUrl}
            poster={media.poster_url}
            autoPlay
            muted
            loop
            playsInline
            controls
            onError={handleMediaError}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        )}
      </div>

      <div className="demo-control-bar">
        <div>
          <span>{playerState === "missing" ? "Demo pending" : activeType === "youtube" ? "YouTube reference" : activeType === "gif" ? "GIF demo" : "Video demo"}</span>
          <strong>{media.media_credit}</strong>
        </div>
        <div className="demo-actions">
          {activeType === "video" && playerState !== "missing" ? (
            <button type="button" onClick={togglePlayback} aria-label={playing ? "Pause demo" : "Play demo"}>
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
          ) : null}
          <button type="button" onClick={openFullscreen} aria-label="Fullscreen demo">
            <Maximize2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function DemoPending({
  exercise,
  isTreadmill,
  speed,
  incline,
}: {
  exercise: Exercise;
  isTreadmill: boolean;
  speed?: string | null;
  incline?: string | null;
}) {
  return (
    <div className="demo-pending">
      <Video size={28} />
      <span>Demo pending</span>
      <strong>{exercise.name}</strong>
      <p>
        Add a real recorded demo at <code>public/exercise-media/{exercise.id}.mp4</code>. FitOS will play it here automatically.
      </p>
      {isTreadmill ? (
        <div className="demo-prescription-mini">
          <span>Speed {speed ?? "5-6 km/h"}</span>
          <span>Incline {incline ?? "8-10%"}</span>
          <span>Tall posture, light rails</span>
        </div>
      ) : null}
    </div>
  );
}
