"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Dumbbell, LockKeyhole, UserPlus } from "lucide-react";
import { Logo } from "@/components/Logo";
import { registerWithEmail, signInWithEmail } from "@/lib/data";
import type { WorkoutMode } from "@/types/fitos";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [nextPath, setNextPath] = useState("/dashboard");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("Athlete");
  const [height, setHeight] = useState("170");
  const [startWeight, setStartWeight] = useState("84");
  const [targetWeight, setTargetWeight] = useState("72");
  const [defaultMode, setDefaultMode] = useState<WorkoutMode>("home");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextPath(params.get("next") || "/dashboard");
    if (params.get("mode") === "register") setAuthMode("register");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      if (authMode === "register") {
        await registerWithEmail({
          email,
          password,
          name,
          height_cm: Number(height),
          start_weight: Number(startWeight),
          target_weight: Number(targetWeight),
          default_mode: defaultMode,
          home_equipment: ["none"],
        });
      } else {
        await signInWithEmail(email, password);
      }
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    }
  }

  return (
    <main className="auth-shell">
      <header className="auth-nav">
        <Logo />
        <Link href="/exercises" className="btn btn-ghost">
          Browse demos <ArrowRight size={16} />
        </Link>
      </header>

      <section className="auth-grid">
        <div className="auth-copy">
          <div className="eyebrow">FitOS cloud profile</div>
          <h1 className="page-title mt-3">One profile. Every workout saved.</h1>
          <p className="page-copy mt-3">
            Create your FitOS account to keep workouts, body metrics, streaks, and progress charts tied to your private profile.
          </p>
          <div className="auth-feature-grid">
            <div>
              <Dumbbell size={18} />
              <strong>Public demos</strong>
              <span>Exercise videos stay browsable without login.</span>
            </div>
            <div>
              <LockKeyhole size={18} />
              <strong>Private logs</strong>
              <span>Workout history is saved only after authentication.</span>
            </div>
            <div>
              <UserPlus size={18} />
              <strong>Personal profile</strong>
              <span>Targets, body metrics, and settings follow your account.</span>
            </div>
          </div>
        </div>

        <form className="auth-panel" onSubmit={submit}>
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            {(["login", "register"] as AuthMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={authMode === mode ? "is-active" : ""}
                onClick={() => setAuthMode(mode)}
              >
                {mode === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          <label>
            <span>Email</span>
            <input className="field" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          <label>
            <span>Password</span>
            <input
              className="field"
              type="password"
              autoComplete={authMode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>

          {authMode === "register" ? (
            <>
              <label>
                <span>Name</span>
                <input className="field" value={name} onChange={(event) => setName(event.target.value)} required />
              </label>
              <div className="auth-measure-grid">
                <label>
                  <span>Height cm</span>
                  <input className="field" inputMode="decimal" value={height} onChange={(event) => setHeight(event.target.value)} required />
                </label>
                <label>
                  <span>Start kg</span>
                  <input className="field" inputMode="decimal" value={startWeight} onChange={(event) => setStartWeight(event.target.value)} required />
                </label>
                <label>
                  <span>Target kg</span>
                  <input className="field" inputMode="decimal" value={targetWeight} onChange={(event) => setTargetWeight(event.target.value)} required />
                </label>
              </div>
              <div className="mode-console">
                {(["home", "gym"] as WorkoutMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`mode-option ${defaultMode === mode ? "is-active" : ""}`}
                    onClick={() => setDefaultMode(mode)}
                  >
                    <span>{mode}</span>
                    <strong>{mode === "home" ? "Start with home backup" : "Start with gym equipment"}</strong>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          <button className="btn w-full" type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Please wait..." : authMode === "login" ? "Login" : "Create account"} <ArrowRight size={16} />
          </button>

          {message ? <p className={`auth-message ${status === "error" ? "is-error" : ""}`}>{message}</p> : null}
          <p className="auth-note">
            Database required: add <code>DATABASE_URL</code> from Neon before registration/login can save to cloud.
          </p>
        </form>
      </section>
    </main>
  );
}

