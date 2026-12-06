"use client";

import type { ChangeEvent, CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { Database, Download, HardDrive, LogOut, RotateCcw, Save, ServerCog, SlidersHorizontal, Upload, UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Section } from "@/components/Section";
import { exportLocalData, importLocalData, resetLocalData, signOut, updateProfile, useProfile, useSession } from "@/lib/data";
import { useFitStore } from "@/store/useFitStore";
import type { WorkoutMode } from "@/types/fitos";

const equipment = ["none", "resistance bands", "dumbbells", "both"];

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: profile } = useProfile();
  const { mode, setMode } = useFitStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(profile?.name ?? "Athlete");
  const [startWeight, setStartWeight] = useState(String(profile?.start_weight ?? 84));
  const [targetWeight, setTargetWeight] = useState(String(profile?.target_weight ?? 72));
  const [height, setHeight] = useState(String(profile?.height_cm ?? 170));
  const [notify, setNotify] = useState(false);
  const [gear, setGear] = useState<string[]>(profile?.home_equipment ?? ["none"]);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dataState, setDataState] = useState("");
  const isLoggedIn = Boolean(session?.user);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setStartWeight(String(profile.start_weight));
    setTargetWeight(String(profile.target_weight));
    setHeight(String(profile.height_cm));
    setMode(profile.default_mode);
    setGear(profile.home_equipment);
  }, [profile, setMode]);

  async function logout() {
    await signOut();
    await queryClient.invalidateQueries();
    router.push("/");
  }

  async function saveProfile() {
    if (!isLoggedIn) {
      router.push("/?next=/settings&mode=register");
      return;
    }
    setSaveState("saving");
    try {
      await updateProfile({
        name,
        height_cm: Number(height),
        start_weight: Number(startWeight),
        target_weight: Number(targetWeight),
        default_mode: mode,
        home_equipment: gear,
      });
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function downloadBackup() {
    const blob = new Blob([exportLocalData()], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fitos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    setDataState("Backup downloaded.");
  }

  async function restoreBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const db = importLocalData(await file.text());
      await queryClient.invalidateQueries();
      setMode(db.profile.default_mode);
      setDataState("Backup restored.");
    } catch (error) {
      setDataState(error instanceof Error ? error.message : "Backup could not be restored.");
    } finally {
      event.target.value = "";
    }
  }

  async function resetData() {
    if (!window.confirm("Reset all local FitOS data? This cannot be undone unless you export a backup first.")) return;
    const db = resetLocalData();
    await queryClient.invalidateQueries();
    setMode(db.profile.default_mode);
    setDataState("Local data reset.");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="terminal-card settings-hero p-4 md:p-5">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="eyebrow">Settings</div>
              <h1 className="page-title mt-3">Training preferences.</h1>
              <p className="mt-3 max-w-xl text-sm text-[var(--tx)]">
                Adjust your targets, default workout mode, and home equipment.
              </p>
            </div>
            <div className="settings-status">
              <HardDrive size={18} />
              <span>{isLoggedIn ? "Signed in" : "Guest mode"}</span>
              <strong>{isLoggedIn ? session?.user?.name ?? "Athlete" : mode}</strong>
            </div>
          </div>
        </div>

        <Section label="Profile">
          <div className="terminal-card settings-grid p-4">
            <label>
              <span>Name</span>
              <input className="field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
            </label>
            <label>
              <span>Height</span>
              <input className="field" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="Height cm" inputMode="decimal" />
            </label>
            <label>
              <span>Start weight</span>
              <input className="field" value={startWeight} onChange={(event) => setStartWeight(event.target.value)} placeholder="Start weight" inputMode="decimal" />
            </label>
            <label>
              <span>Target weight</span>
              <input className="field" value={targetWeight} onChange={(event) => setTargetWeight(event.target.value)} placeholder="Target weight" inputMode="decimal" />
            </label>
            <button className="btn settings-save" onClick={saveProfile} type="button">
              {isLoggedIn ? <Save size={16} /> : <UserPlus size={16} />}
              {saveState === "saving" ? "Saving..." : isLoggedIn ? "Save Profile" : "Create Account to Save"}
            </button>
            {!isLoggedIn ? <p className="text-[var(--dim)]">Profile changes need a FitOS account before they can be saved to Neon.</p> : null}
            {saveState === "saved" ? <p className="text-[var(--green)]">Settings saved.</p> : null}
            {saveState === "error" ? <p className="text-[var(--pink)]">Settings could not be saved.</p> : null}
          </div>
        </Section>

        <Section label="Preferences">
          <div className="terminal-card space-y-4 p-4">
            <div className="mode-console">
              {(["gym", "home"] as WorkoutMode[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setMode(item)}
                  className={`mode-option ${mode === item ? "is-active" : ""}`}
                  style={{ "--mode-col": item === "gym" ? "var(--green)" : "var(--pink)" } as CSSProperties}
                  type="button"
                >
                  <span>{item}</span>
                  <strong>{item === "gym" ? "Gym equipment" : "At-home version"}</strong>
                </button>
              ))}
            </div>
            <div className="gear-grid">
              {equipment.map((item) => (
                <label key={item} className="gear-chip">
                  <input
                    type="checkbox"
                    checked={gear.includes(item)}
                    onChange={(event) => setGear((current) => (event.target.checked ? [...current, item] : current.filter((value) => value !== item)))}
                  />
                  <SlidersHorizontal size={14} />
                  {item}
                </label>
              ))}
            </div>
            <label className="settings-toggle">
              Notifications
              <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
            </label>
          </div>
        </Section>

        <Section label="Local Data">
          <div className="terminal-card space-y-4 p-4">
            <div className="data-note">
              <HardDrive size={18} />
              <div>
                <strong>Stored on this device</strong>
                <p>Export a backup before clearing browser data or moving to another device.</p>
              </div>
            </div>
            <div className="data-actions">
              <button className="btn" onClick={downloadBackup} type="button">
                <Download size={16} /> Export JSON
              </button>
              <button className="btn" onClick={() => fileInputRef.current?.click()} type="button">
                <Upload size={16} /> Import JSON
              </button>
              <button className="btn btn-pink" onClick={resetData} type="button">
                <RotateCcw size={16} /> Reset Data
              </button>
            </div>
            <input ref={fileInputRef} className="sr-only" type="file" accept="application/json,.json" onChange={restoreBackup} />
            {dataState ? <p className="text-[var(--tx)]">{dataState}</p> : null}
          </div>
        </Section>

        <Section label="Cloud Database">
          <div className="terminal-card cloud-db-panel p-4">
            <div className="data-note">
              <Database size={18} />
              <div>
                <strong>Neon Postgres is the primary store</strong>
                <p>FitOS now uses custom account sessions and a private Postgres profile, so Supabase is no longer required.</p>
              </div>
            </div>
            <div className="database-route">
              <div className="is-live">
                <span>01 / Active</span>
                <strong>Email/password login</strong>
                <p>Passwords are stored as scrypt hashes and sessions use HTTP-only cookies.</p>
              </div>
              <div>
                <span>02 / Active</span>
                <strong>Neon Postgres</strong>
                <p>Profiles, workout logs, body metrics, photos, and exercises are ready for hosted sync.</p>
              </div>
              <div>
                <span>03 / Backup</span>
                <strong>JSON export</strong>
                <p>Browser backups stay available for offline safety and future migration tools.</p>
              </div>
            </div>
            <div className="cloud-db-grid">
              <div>
                <ServerCog size={18} />
              <span>Current mode</span>
              <strong>Neon-ready auth</strong>
              </div>
              <div>
                <Database size={18} />
              <span>Cloud target</span>
              <strong>Neon Postgres</strong>
              </div>
            </div>
            <p className="text-[var(--dim)]">
              Schema and migration notes live in <code>docs/database</code>. Add <code>DATABASE_URL</code> and <code>AUTH_SESSION_SECRET</code> for hosted login.
            </p>
          </div>
        </Section>

        <Section label="Account">
          {isLoggedIn ? (
            <button className="btn btn-pink w-full" onClick={logout} type="button">
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <button className="btn w-full" onClick={() => router.push("/?next=/settings&mode=register")} type="button">
              <UserPlus size={16} /> Create Account
            </button>
          )}
        </Section>
      </div>
    </AppShell>
  );
}
