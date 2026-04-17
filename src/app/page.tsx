"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ─── Types ─────────────────────────────────────────────────────────

interface Macros {
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  sugar: string;
}

interface FoodAnalysis {
  name: string;
  mealType: string;
  portionSize: string;
  calories: number;
  macros: Macros;
  micronutrients: string[];
  bodyEffects: string[];
  precautions: string[];
  isHealthy: boolean;
  healthScore: number;
  healthVerdict: string;
  healthyAlternatives: string[];
  ingredients: string[];
}

interface MealEntry {
  id: string;
  analysis: FoodAnalysis;
  imageUrl: string;
  timestamp: string;
}

interface UserProfile {
  name: string;
  age: string;
  weight: string;
  height: string;
  bodyFat: string;
  goal: string;
  physiqueSynced: boolean;
}

interface DreamPhysiquePlan {
  summary: string;
  dailyCalories: number;
  dailyMacros: { protein: string; carbs: string; fat: string; fiber: string };
  proteinPerKg: string;
  mealFrequency: string;
  keyAdvice: string[];
  foodsToFocus: string[];
  foodsToAvoid: string[];
  estimatedTimeline: string;
  weeklyCheckpoint: string;
}

type Screen =
  | "onboarding"
  | "dashboard"
  | "scan"
  | "settings"
  | "dream-physique"
  | "dream-summary";

const GOALS = ["Cut", "Gain", "Maingain", "Skinny Fat Fix"];

// ─── Icons ─────────────────────────────────────────────────────────

function IconBack({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="p-2 -ml-2 active:bg-black/5 rounded-xl transition-colors">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5" /><polyline points="12 19 5 12 12 5" />
      </svg>
    </button>
  );
}

function IconMenu({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="p-2 -ml-2 active:bg-black/5 rounded-xl transition-colors">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="16" y2="12" /><line x1="3" y1="18" x2="12" y2="18" />
      </svg>
    </button>
  );
}

function IconX({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="p-2 active:bg-black/5 rounded-xl transition-colors">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  );
}

function IconCamera() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function IconUpload() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconFlame({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function IconTrash({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    </button>
  );
}

function IconSettings() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function IconTarget() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconSync() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

// ─── Helpers ───────────────────────────────────────────────────────

function parseGrams(s: string): number {
  return parseFloat(s) || 0;
}

function getStoredProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("ml_profile");
  return raw ? JSON.parse(raw) : null;
}

function getStoredMeals(): MealEntry[] {
  if (typeof window === "undefined") return [];
  const raw = sessionStorage.getItem("ml_meals");
  return raw ? JSON.parse(raw) : [];
}

function getStoredPlan(): DreamPhysiquePlan | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("ml_plan");
  return raw ? JSON.parse(raw) : null;
}

function isProfileComplete(p: UserProfile): boolean {
  return !!(p.name && p.age && p.weight && p.height && p.goal);
}

function profileMissingFields(p: UserProfile): string[] {
  const missing: string[] = [];
  if (!p.name) missing.push("name");
  if (!p.age) missing.push("age");
  if (!p.weight) missing.push("weight");
  if (!p.height) missing.push("height");
  if (!p.bodyFat) missing.push("bodyFat");
  if (!p.goal) missing.push("goal");
  return missing;
}

// ─── Small Components ──────────────────────────────────────────────

function HealthRing({ score, size = 72 }: { score: number; size?: number }) {
  const r = size * 0.39;
  const circ = 2 * Math.PI * r;
  const prog = (score / 10) * circ;
  const color = score >= 8 ? "#22c55e" : score >= 5 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e8e2d6" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - prog} style={{ transition: "stroke-dashoffset 1s ease-out" }} />
      </svg>
      <span className="absolute text-lg font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

function MacroPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 bg-white rounded-2xl px-3 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-[#f0ebe3]">
      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
      <span className="text-[15px] font-bold text-[#0a0a0a]">{value}</span>
      <span className="text-[11px] font-medium text-[#8a8578] uppercase tracking-wider">{label}</span>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="h-8 w-48 rounded-xl animate-shimmer" />
      <div className="grid grid-cols-3 gap-3">{[1, 2, 3].map(i => <div key={i} className="h-20 rounded-2xl animate-shimmer" />)}</div>
      <div className="h-24 rounded-2xl animate-shimmer" />
      <div className="h-32 rounded-2xl animate-shimmer" />
    </div>
  );
}

function ProgressBar({ current, target, color, label }: { current: number; target: number; color: string; label: string }) {
  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-[12px] font-semibold text-[#6a6458] uppercase tracking-wider">{label}</span>
        <span className="text-[13px] font-bold text-[#0a0a0a]">{current}<span className="text-[#b0a898] font-medium">/{target}{label === "Calories" ? "" : "g"}</span></span>
      </div>
      <div className="h-2 bg-[#ebe4d6] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

// ─── Onboarding Screen ─────────────────────────────────────────────

function OnboardingScreen({ onComplete }: { onComplete: (p: UserProfile) => void }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>({
    name: "", age: "", weight: "", height: "", bodyFat: "", goal: "", physiqueSynced: false,
  });

  const set = (key: keyof UserProfile, val: string) => setProfile(p => ({ ...p, [key]: val }));

  const steps = [
    // Step 0 — Name
    <div key="name" className="animate-fade-up">
      <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">What should we<br />call you?</h2>
      <p className="text-[14px] text-[#8a8578] mt-2 mb-8">First name works great.</p>
      <input
        autoFocus
        type="text"
        placeholder="Your name"
        value={profile.name}
        onChange={e => set("name", e.target.value)}
        className="w-full px-4 py-3.5 bg-white border border-[#e8e2d6] rounded-2xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors"
      />
    </div>,

    // Step 1 — Body stats
    <div key="stats" className="animate-fade-up">
      <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">Your body stats</h2>
      <p className="text-[14px] text-[#8a8578] mt-2 mb-8">This helps us calculate accurate macros.</p>
      <div className="space-y-3">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Age</label>
            <input type="number" placeholder="25" value={profile.age} onChange={e => set("age", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
          <div className="flex-1">
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Weight (kg)</label>
            <input type="number" placeholder="75" value={profile.weight} onChange={e => set("weight", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Height (cm)</label>
            <input type="number" placeholder="175" value={profile.height} onChange={e => set("height", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
          <div className="flex-1">
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Body Fat % <span className="text-[#c0b8a8]">(optional)</span></label>
            <input type="number" placeholder="15" value={profile.bodyFat} onChange={e => set("bodyFat", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        </div>
      </div>
    </div>,

    // Step 2 — Goal
    <div key="goal" className="animate-fade-up">
      <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">What&apos;s your<br />body goal?</h2>
      <p className="text-[14px] text-[#8a8578] mt-2 mb-8">We&apos;ll tailor your macro targets.</p>
      <div className="grid grid-cols-2 gap-3">
        {GOALS.map(g => (
          <button key={g} onClick={() => set("goal", g)}
            className={`py-4 px-4 rounded-2xl text-[15px] font-bold border-2 transition-all active:scale-[0.97] ${
              profile.goal === g
                ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                : "bg-white text-[#0a0a0a] border-[#e8e2d6] hover:border-[#ccc5b8]"
            }`}>
            {g}
          </button>
        ))}
      </div>
    </div>,
  ];

  const canNext =
    step === 0 ? !!profile.name.trim() :
    step === 1 ? !!(profile.age && profile.weight && profile.height) :
    step === 2 ? !!profile.goal : false;

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(s => s + 1);
    } else {
      onComplete(profile);
    }
  };

  const handleSkip = () => {
    onComplete(profile);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#faf7f2]">
      {/* Progress dots */}
      <div className="px-5 pt-[env(safe-area-inset-top,16px)]">
        <div className="flex items-center gap-2 pt-6 mb-2">
          {step > 0 && <IconBack onClick={() => setStep(s => s - 1)} />}
          <div className="flex gap-1.5 flex-1 justify-center pr-8">
            {steps.map((_, i) => (
              <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i <= step ? "bg-[#0a0a0a] w-8" : "bg-[#ddd5c8] w-4"}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 pt-8">{steps[step]}</div>

      {/* Bottom */}
      <div className="px-5 pb-[env(safe-area-inset-bottom,24px)] pt-4 space-y-2">
        <button onClick={handleNext} disabled={!canNext}
          className={`w-full py-3.5 rounded-2xl text-[15px] font-bold transition-all active:scale-[0.98] ${
            canNext ? "bg-[#0a0a0a] text-white" : "bg-[#e8e2d6] text-[#b0a898] cursor-not-allowed"
          }`}>
          {step === steps.length - 1 ? "Get Started" : "Continue"}
        </button>
        <button onClick={handleSkip} className="w-full py-2.5 text-[13px] font-semibold text-[#8a8578]">
          Skip for now
        </button>
      </div>
    </div>
  );
}

// ─── Dashboard Screen ──────────────────────────────────────────────

function DashboardScreen({
  profile,
  meals,
  plan,
  onScan,
  onOpenSidebar,
}: {
  profile: UserProfile;
  meals: MealEntry[];
  plan: DreamPhysiquePlan | null;
  onScan: () => void;
  onOpenSidebar: () => void;
}) {
  const todayMeals = meals.filter(m => {
    const d = new Date(m.timestamp);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  const totals = {
    calories: todayMeals.reduce((s, m) => s + m.analysis.calories, 0),
    protein: todayMeals.reduce((s, m) => s + parseGrams(m.analysis.macros.protein), 0),
    carbs: todayMeals.reduce((s, m) => s + parseGrams(m.analysis.macros.carbs), 0),
    fat: todayMeals.reduce((s, m) => s + parseGrams(m.analysis.macros.fat), 0),
  };

  const targets = plan && profile.physiqueSynced
    ? {
        calories: plan.dailyCalories,
        protein: parseGrams(plan.dailyMacros.protein),
        carbs: parseGrams(plan.dailyMacros.carbs),
        fat: parseGrams(plan.dailyMacros.fat),
      }
    : null;

  const greeting = profile.name ? `Hey ${profile.name}` : "Hey there";

  return (
    <div className="animate-fade-up space-y-5">
      {/* Greeting */}
      <div>
        <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">{greeting}</h2>
        <p className="text-[14px] text-[#8a8578] mt-1">
          {todayMeals.length === 0 ? "No meals logged today. Let's start." : `${todayMeals.length} meal${todayMeals.length > 1 ? "s" : ""} logged today`}
        </p>
      </div>

      {/* Calorie Card */}
      <div className="bg-[#0a0a0a] rounded-3xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-white/50 font-semibold uppercase tracking-wider mb-1">Today&apos;s Calories</div>
            <div className="text-[42px] font-black leading-none">{totals.calories}</div>
            {targets && (
              <div className="text-[13px] text-white/50 mt-1">of {targets.calories} target</div>
            )}
          </div>
          <div className="flex flex-col items-center gap-1">
            <IconFlame size={32} />
            <span className="text-[11px] text-white/40 font-medium">{todayMeals.length} meals</span>
          </div>
        </div>
        {targets && (
          <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-white/80 rounded-full transition-all duration-700"
              style={{ width: `${Math.min((totals.calories / targets.calories) * 100, 100)}%` }} />
          </div>
        )}
      </div>

      {/* Macro Progress (if synced) */}
      {targets ? (
        <div className="bg-white rounded-2xl p-4 border border-[#f0ebe3] space-y-3.5">
          <h3 className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider">Macro Targets</h3>
          <ProgressBar label="Protein" current={Math.round(totals.protein)} target={Math.round(targets.protein)} color="#3b82f6" />
          <ProgressBar label="Carbs" current={Math.round(totals.carbs)} target={Math.round(targets.carbs)} color="#f59e0b" />
          <ProgressBar label="Fat" current={Math.round(totals.fat)} target={Math.round(targets.fat)} color="#ef4444" />
        </div>
      ) : (
        /* Simple macro pills when no plan synced */
        <div className="grid grid-cols-3 gap-2.5">
          <MacroPill label="Protein" value={`${Math.round(totals.protein)}g`} color="#3b82f6" />
          <MacroPill label="Carbs" value={`${Math.round(totals.carbs)}g`} color="#f59e0b" />
          <MacroPill label="Fat" value={`${Math.round(totals.fat)}g`} color="#ef4444" />
        </div>
      )}

      {/* Recent Meals */}
      {todayMeals.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider">Recent Meals</h3>
            <button onClick={onOpenSidebar} className="text-[12px] font-semibold text-[#8a8578]">See All</button>
          </div>
          <div className="space-y-2.5">
            {todayMeals.slice(0, 3).map(meal => (
              <div key={meal.id} className="flex items-center gap-3 bg-white rounded-2xl p-3 border border-[#f0ebe3]">
                <img src={meal.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-[14px] font-bold text-[#0a0a0a] truncate">{meal.analysis.name}</h4>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-[12px] font-bold text-[#0a0a0a]">{meal.analysis.calories} cal</span>
                    <span className="text-[12px] text-[#8a8578]">{meal.analysis.macros.protein} P</span>
                  </div>
                </div>
                <span className="text-[11px] text-[#b0a898] shrink-0">
                  {new Date(meal.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No plan hint */}
      {!targets && (
        <div className="bg-[#f5f0e8] rounded-2xl p-4 border border-[#e8e2d6]">
          <p className="text-[13px] text-[#6a6458] leading-relaxed">
            Set up <strong>Dream Physique</strong> in settings to see daily macro targets and track progress against your goals.
          </p>
        </div>
      )}

      {/* Log Meal CTA */}
      <button onClick={onScan}
        className="w-full flex items-center justify-center gap-2.5 py-4 bg-[#0a0a0a] text-white text-[16px] font-bold rounded-2xl active:scale-[0.98] transition-transform shadow-lg shadow-black/10">
        <IconCamera />
        Log a Meal
      </button>
    </div>
  );
}

// ─── Scan Screen ───────────────────────────────────────────────────

function ScanScreen({
  onBack,
  onSave,
}: {
  onBack: () => void;
  onSave: (entry: MealEntry) => void;
}) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState("image/jpeg");
  const [userHint, setUserHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [saved, setSaved] = useState(false);
  const [showHintStep, setShowHintStep] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setError(null);
    setAnalysis(null);
    setSaved(false);
    setShowHintStep(true);
    setImageMime(file.type || "image/jpeg");

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      setImageBase64(result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const analyzeImage = async () => {
    if (!imageBase64) return;
    setShowHintStep(false);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageBase64, mimeType: imageMime, userHint: userHint.trim() || undefined }),
      });
      if (!res.ok) throw new Error("Analysis failed");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!analysis || !imagePreview || saved) return;
    const entry: MealEntry = {
      id: Date.now().toString(),
      analysis,
      imageUrl: imagePreview,
      timestamp: new Date().toISOString(),
    };
    onSave(entry);
    setSaved(true);
  };

  const resetScan = () => {
    setImagePreview(null);
    setImageBase64(null);
    setUserHint("");
    setAnalysis(null);
    setError(null);
    setSaved(false);
    setShowHintStep(false);
  };

  return (
    <div className="animate-fade-up space-y-5">
      {/* No image yet — upload area */}
      {!imagePreview && (
        <>
          <div className="mb-2">
            <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">Scan Your<br />Meal</h2>
            <p className="text-[14px] text-[#8a8578] mt-2">Take a photo or upload an image for instant macros.</p>
          </div>

          <div className="bg-white rounded-3xl border-2 border-dashed border-[#ddd5c8] p-8 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-[#f5f0e8] flex items-center justify-center mb-5 animate-pulse-soft">
              <IconCamera />
            </div>
            <p className="text-[15px] font-semibold text-[#0a0a0a] mb-1">Snap or Upload</p>
            <p className="text-[13px] text-[#8a8578] mb-6">JPG, PNG, HEIC supported</p>

            <div className="flex gap-3 w-full">
              <button onClick={() => cameraRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#0a0a0a] text-white text-[14px] font-bold rounded-2xl active:scale-[0.97] transition-transform">
                <IconCamera /> Camera
              </button>
              <button onClick={() => fileRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#f5f0e8] text-[#0a0a0a] text-[14px] font-bold rounded-2xl active:scale-[0.97] transition-transform border border-[#e8e2d6]">
                <IconUpload /> Gallery
              </button>
            </div>
          </div>
          <p className="text-center text-[12px] text-[#b0a898]">Works best with clear, well-lit food photos</p>
        </>
      )}

      {/* Image selected */}
      {imagePreview && (
        <>
          {/* Preview */}
          <div className="relative">
            <img src={imagePreview} alt="Food" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-lg" />
            <button onClick={resetScan}
              className="absolute top-3 right-3 w-9 h-9 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white active:bg-black/70 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Hint step — shown after image, before analysis */}
          {showHintStep && !loading && !analysis && (
            <div className="animate-fade-up space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-[#f0ebe3]">
                <label className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2 block">
                  What are you eating? <span className="text-[#b0a898] font-medium normal-case tracking-normal">(optional but helps AI accuracy)</span>
                </label>
                <input
                  type="text"
                  placeholder='e.g. "Chicken biryani with raita" or "Post-workout shake"'
                  value={userHint}
                  onChange={e => setUserHint(e.target.value)}
                  className="w-full px-3.5 py-3 bg-[#faf7f2] border border-[#e8e2d6] rounded-xl text-[14px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors"
                />
              </div>
              <button onClick={analyzeImage}
                className="w-full py-3.5 bg-[#0a0a0a] text-white text-[15px] font-bold rounded-2xl active:scale-[0.98] transition-transform">
                Analyze Meal
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && <Skeleton />}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center animate-scale-in">
              <p className="text-[14px] text-red-600 font-medium">{error}</p>
              <button onClick={() => { setError(null); setShowHintStep(true); }}
                className="mt-3 px-5 py-2 bg-red-100 text-red-700 text-[13px] font-semibold rounded-xl">
                Try Again
              </button>
            </div>
          )}

          {/* Results */}
          {analysis && !loading && (
            <div className="space-y-4 animate-fade-up">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 bg-[#0a0a0a] text-white text-[11px] font-semibold rounded-full uppercase tracking-wide">{analysis.mealType}</span>
                    {analysis.isHealthy && <span className="px-2.5 py-0.5 bg-green-100 text-green-700 text-[11px] font-semibold rounded-full">Healthy</span>}
                  </div>
                  <h2 className="text-[22px] font-bold text-[#0a0a0a] leading-tight">{analysis.name}</h2>
                  <p className="text-[13px] text-[#8a8578] mt-0.5">{analysis.portionSize}</p>
                </div>
                <HealthRing score={analysis.healthScore} />
              </div>

              {/* Calories */}
              <div className="flex items-center gap-3 bg-[#0a0a0a] text-white rounded-2xl px-5 py-4">
                <IconFlame />
                <div>
                  <div className="text-[28px] font-black leading-none">{analysis.calories}</div>
                  <div className="text-[12px] text-white/60 font-medium mt-0.5">CALORIES</div>
                </div>
              </div>

              {/* Macros */}
              <div className="grid grid-cols-3 gap-2.5">
                <MacroPill label="Protein" value={analysis.macros.protein} color="#3b82f6" />
                <MacroPill label="Carbs" value={analysis.macros.carbs} color="#f59e0b" />
                <MacroPill label="Fat" value={analysis.macros.fat} color="#ef4444" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <MacroPill label="Fiber" value={analysis.macros.fiber} color="#22c55e" />
                <MacroPill label="Sugar" value={analysis.macros.sugar} color="#ec4899" />
              </div>

              {/* Verdict */}
              <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-[#f0ebe3]">
                <h3 className="text-[13px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2">Verdict</h3>
                <p className="text-[14px] text-[#4a4740] leading-relaxed">{analysis.healthVerdict}</p>
              </div>

              {/* Body Effects */}
              {analysis.bodyEffects.length > 0 && (
                <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-[#f0ebe3]">
                  <h3 className="text-[13px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2.5">Body Effects</h3>
                  <div className="space-y-2">
                    {analysis.bodyEffects.map((e, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                        <span className="text-[13px] text-[#4a4740] leading-relaxed">{e}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Precautions */}
              {analysis.precautions.length > 0 && (
                <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200/60">
                  <h3 className="text-[13px] font-bold text-amber-800 uppercase tracking-wider mb-2.5">Precautions</h3>
                  <div className="space-y-2">
                    {analysis.precautions.map((p, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="text-amber-500 text-[12px] mt-0.5 shrink-0">&#9888;</span>
                        <span className="text-[13px] text-amber-900 leading-relaxed">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ingredients */}
              {analysis.ingredients.length > 0 && (
                <div className="bg-white rounded-2xl p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] border border-[#f0ebe3]">
                  <h3 className="text-[13px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2.5">Detected Ingredients</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.ingredients.map((ing, i) => (
                      <span key={i} className="px-2.5 py-1 bg-[#f5f0e8] text-[12px] font-medium text-[#4a4740] rounded-full">{ing}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Alternatives */}
              {analysis.healthyAlternatives.length > 0 && (
                <div className="bg-green-50/80 rounded-2xl p-4 border border-green-200/60">
                  <h3 className="text-[13px] font-bold text-green-800 uppercase tracking-wider mb-2.5">
                    {analysis.isHealthy ? "Goes Well With" : "Healthier Alternatives"}
                  </h3>
                  <div className="space-y-2">
                    {analysis.healthyAlternatives.map((a, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="text-green-500 text-[13px] mt-0.5 shrink-0">+</span>
                        <span className="text-[13px] text-green-900 leading-relaxed">{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <button onClick={handleSave} disabled={saved}
                  className={`w-full py-3.5 rounded-2xl text-[15px] font-bold transition-all active:scale-[0.98] ${
                    saved ? "bg-green-600 text-white cursor-default" : "bg-[#0a0a0a] text-white"
                  }`}>
                  {saved ? "Saved to Meal Log" : "Save to Meal Log"}
                </button>
                <button onClick={resetScan}
                  className="w-full py-3 rounded-2xl text-[14px] font-semibold text-[#0a0a0a] border border-[#e8e2d6] active:bg-[#f5f0e8] transition-colors">
                  Log Another Meal
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Hidden inputs */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleInputChange} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleInputChange} />
    </div>
  );
}

// ─── Settings Screen ───────────────────────────────────────────────

function SettingsScreen({
  profile,
  plan,
  onBack,
  onOpenDreamPhysique,
  onResetProfile,
}: {
  profile: UserProfile;
  plan: DreamPhysiquePlan | null;
  onBack: () => void;
  onOpenDreamPhysique: () => void;
  onResetProfile: () => void;
}) {
  const complete = isProfileComplete(profile);

  return (
    <div className="animate-fade-up space-y-5">
      <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">Settings</h2>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl p-5 border border-[#f0ebe3]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-[#0a0a0a] flex items-center justify-center text-white">
            <IconUser />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#0a0a0a]">{profile.name || "No Name"}</h3>
            <p className="text-[12px] text-[#8a8578]">{profile.goal || "No goal set"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { l: "Age", v: profile.age ? `${profile.age} years` : "—" },
            { l: "Weight", v: profile.weight ? `${profile.weight} kg` : "—" },
            { l: "Height", v: profile.height ? `${profile.height} cm` : "—" },
            { l: "Body Fat", v: profile.bodyFat ? `${profile.bodyFat}%` : "—" },
          ].map(({ l, v }) => (
            <div key={l} className="bg-[#faf7f2] rounded-xl p-3">
              <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">{l}</div>
              <div className="text-[15px] font-bold text-[#0a0a0a] mt-0.5">{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dream Physique */}
      <button onClick={onOpenDreamPhysique}
        className="w-full flex items-center gap-3.5 bg-white rounded-2xl p-4 border border-[#f0ebe3] active:bg-[#faf7f2] transition-colors text-left">
        <div className="w-10 h-10 rounded-full bg-[#f5f0e8] flex items-center justify-center shrink-0">
          <IconTarget />
        </div>
        <div className="flex-1">
          <h4 className="text-[15px] font-bold text-[#0a0a0a]">Dream Physique</h4>
          <p className="text-[12px] text-[#8a8578] mt-0.5">
            {plan && complete ? "View your personalized plan" : "Get AI-powered macro targets for your goals"}
          </p>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b0a898" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Reset */}
      <button onClick={onResetProfile}
        className="w-full py-3 text-red-500 text-[14px] font-semibold rounded-xl border border-red-200 active:bg-red-50 transition-colors">
        Reset Profile &amp; Start Over
      </button>
    </div>
  );
}

// ─── Dream Physique Form (for missing fields) ──────────────────────

function DreamPhysiqueFormScreen({
  profile,
  missingFields,
  onBack,
  onSubmit,
}: {
  profile: UserProfile;
  missingFields: string[];
  onBack: () => void;
  onSubmit: (updated: UserProfile) => void;
}) {
  const [form, setForm] = useState<UserProfile>({ ...profile });
  const set = (key: keyof UserProfile, val: string) => setForm(p => ({ ...p, [key]: val }));

  const allFilled = missingFields.every(f => {
    const v = form[f as keyof UserProfile];
    return typeof v === "string" ? v.trim() !== "" : !!v;
  });

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <h2 className="text-[28px] font-black text-[#0a0a0a] leading-tight">Complete Your Profile</h2>
        <p className="text-[14px] text-[#8a8578] mt-2">We need a few more details to build your plan.</p>
      </div>

      <div className="space-y-3">
        {missingFields.includes("name") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Name</label>
            <input type="text" placeholder="Your name" value={form.name} onChange={e => set("name", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        )}
        {missingFields.includes("age") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Age</label>
            <input type="number" placeholder="25" value={form.age} onChange={e => set("age", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        )}
        {missingFields.includes("weight") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Weight (kg)</label>
            <input type="number" placeholder="75" value={form.weight} onChange={e => set("weight", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        )}
        {missingFields.includes("height") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Height (cm)</label>
            <input type="number" placeholder="175" value={form.height} onChange={e => set("height", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        )}
        {missingFields.includes("bodyFat") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1 block">Body Fat %</label>
            <input type="number" placeholder="15" value={form.bodyFat} onChange={e => set("bodyFat", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#e8e2d6] rounded-xl text-[16px] font-medium text-[#0a0a0a] placeholder:text-[#c0b8a8] focus:outline-none focus:border-[#0a0a0a] transition-colors" />
          </div>
        )}
        {missingFields.includes("goal") && (
          <div>
            <label className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-2 block">Body Goal</label>
            <div className="grid grid-cols-2 gap-2.5">
              {GOALS.map(g => (
                <button key={g} onClick={() => set("goal", g)}
                  className={`py-3 rounded-xl text-[14px] font-bold border-2 transition-all ${
                    form.goal === g ? "bg-[#0a0a0a] text-white border-[#0a0a0a]" : "bg-white text-[#0a0a0a] border-[#e8e2d6]"
                  }`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button onClick={() => onSubmit(form)} disabled={!allFilled}
        className={`w-full py-3.5 rounded-2xl text-[15px] font-bold transition-all ${
          allFilled ? "bg-[#0a0a0a] text-white active:scale-[0.98]" : "bg-[#e8e2d6] text-[#b0a898] cursor-not-allowed"
        }`}>
        Generate My Plan
      </button>
    </div>
  );
}

// ─── Dream Physique Summary Screen ─────────────────────────────────

function DreamSummaryScreen({
  plan,
  synced,
  onSync,
  onBack,
}: {
  plan: DreamPhysiquePlan;
  synced: boolean;
  onSync: () => void;
  onBack: () => void;
}) {
  return (
    <div className="animate-fade-up space-y-4">
      <h2 className="text-[24px] font-black text-[#0a0a0a] leading-tight">Your Plan</h2>

      {/* Summary */}
      <div className="bg-[#0a0a0a] rounded-2xl p-5 text-white">
        <p className="text-[14px] leading-relaxed text-white/90">{plan.summary}</p>
      </div>

      {/* Daily Targets */}
      <div className="bg-white rounded-2xl p-4 border border-[#f0ebe3]">
        <h3 className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-3">Daily Targets</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#faf7f2] rounded-xl p-3 text-center">
            <div className="text-[22px] font-black text-[#0a0a0a]">{plan.dailyCalories}</div>
            <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Calories</div>
          </div>
          <div className="bg-[#faf7f2] rounded-xl p-3 text-center">
            <div className="text-[22px] font-black text-blue-600">{plan.dailyMacros.protein}</div>
            <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Protein</div>
          </div>
          <div className="bg-[#faf7f2] rounded-xl p-3 text-center">
            <div className="text-[22px] font-black text-amber-600">{plan.dailyMacros.carbs}</div>
            <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Carbs</div>
          </div>
          <div className="bg-[#faf7f2] rounded-xl p-3 text-center">
            <div className="text-[22px] font-black text-red-500">{plan.dailyMacros.fat}</div>
            <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Fat</div>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-[13px] text-[#6a6458]">
          <span className="font-semibold">{plan.proteinPerKg}</span>
          <span className="text-[#b0a898]">|</span>
          <span>{plan.mealFrequency}</span>
        </div>
      </div>

      {/* Key Advice */}
      <div className="bg-white rounded-2xl p-4 border border-[#f0ebe3]">
        <h3 className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2.5">Key Advice</h3>
        <div className="space-y-2">
          {plan.keyAdvice.map((a, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#0a0a0a] mt-1.5 shrink-0" />
              <span className="text-[13px] text-[#4a4740] leading-relaxed">{a}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Foods */}
      <div className="grid grid-cols-1 gap-3">
        <div className="bg-green-50/80 rounded-2xl p-4 border border-green-200/60">
          <h3 className="text-[12px] font-bold text-green-800 uppercase tracking-wider mb-2.5">Focus Foods</h3>
          <div className="flex flex-wrap gap-1.5">
            {plan.foodsToFocus.map((f, i) => (
              <span key={i} className="px-2.5 py-1 bg-green-100 text-[12px] font-medium text-green-800 rounded-full">{f}</span>
            ))}
          </div>
        </div>
        <div className="bg-red-50/80 rounded-2xl p-4 border border-red-200/60">
          <h3 className="text-[12px] font-bold text-red-800 uppercase tracking-wider mb-2.5">Limit or Avoid</h3>
          <div className="flex flex-wrap gap-1.5">
            {plan.foodsToAvoid.map((f, i) => (
              <span key={i} className="px-2.5 py-1 bg-red-100 text-[12px] font-medium text-red-800 rounded-full">{f}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl p-4 border border-[#f0ebe3]">
        <h3 className="text-[12px] font-bold text-[#0a0a0a] uppercase tracking-wider mb-2">Timeline</h3>
        <p className="text-[14px] text-[#4a4740] leading-relaxed">{plan.estimatedTimeline}</p>
        <div className="mt-3 pt-3 border-t border-[#f0ebe3]">
          <h4 className="text-[11px] font-semibold text-[#8a8578] uppercase tracking-wider mb-1">Weekly Checkpoint</h4>
          <p className="text-[13px] text-[#4a4740]">{plan.weeklyCheckpoint}</p>
        </div>
      </div>

      {/* Sync Button */}
      <button onClick={onSync} disabled={synced}
        className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-[15px] font-bold transition-all active:scale-[0.98] ${
          synced ? "bg-green-600 text-white cursor-default" : "bg-[#0a0a0a] text-white"
        }`}>
        {synced ? (
          <>Synced to Dashboard</>
        ) : (
          <><IconSync /> Sync Targets to Dashboard</>
        )}
      </button>
    </div>
  );
}

// ─── Sidebar ───────────────────────────────────────────────────────

function Sidebar({
  open,
  onClose,
  meals,
  onDelete,
  onClearAll,
}: {
  open: boolean;
  onClose: () => void;
  meals: MealEntry[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}) {
  if (!open) return null;

  const totalCal = meals.reduce((s, m) => s + m.analysis.calories, 0);
  const totalPro = meals.reduce((s, m) => s + parseGrams(m.analysis.macros.protein), 0);

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-[85%] max-w-[340px] bg-[#faf7f2] z-50 sidebar-enter shadow-2xl flex flex-col">
        <div className="px-5 pt-[env(safe-area-inset-top,16px)] pb-4 border-b border-[#ebe4d6]">
          <div className="flex items-center justify-between pt-4">
            <h2 className="text-[20px] font-bold text-[#0a0a0a]">Meal History</h2>
            <IconX onClick={onClose} />
          </div>
          {meals.length > 0 && (
            <div className="flex gap-3 mt-4">
              <div className="flex-1 bg-white rounded-xl p-3 border border-[#f0ebe3]">
                <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Calories</div>
                <div className="text-[20px] font-black text-[#0a0a0a]">{totalCal}</div>
              </div>
              <div className="flex-1 bg-white rounded-xl p-3 border border-[#f0ebe3]">
                <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Protein</div>
                <div className="text-[20px] font-black text-[#0a0a0a]">{totalPro.toFixed(0)}g</div>
              </div>
              <div className="flex-1 bg-white rounded-xl p-3 border border-[#f0ebe3]">
                <div className="text-[11px] text-[#8a8578] font-medium uppercase tracking-wider">Meals</div>
                <div className="text-[20px] font-black text-[#0a0a0a]">{meals.length}</div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {meals.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-full bg-[#ebe4d6] flex items-center justify-center mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8578" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
              </div>
              <p className="text-[15px] font-semibold text-[#8a8578]">No meals yet</p>
              <p className="text-[13px] text-[#b0a898] mt-1">Scan your first meal to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {meals.map(meal => (
                <div key={meal.id} className="bg-white rounded-2xl p-3.5 border border-[#f0ebe3] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                  <div className="flex gap-3">
                    <img src={meal.imageUrl} alt={meal.analysis.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-[14px] font-bold text-[#0a0a0a] truncate">{meal.analysis.name}</h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-[#8a8578]">{new Date(meal.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                            <span className="text-[11px] px-1.5 py-0.5 bg-[#f5f0e8] rounded-md text-[#6a6458] font-medium">{meal.analysis.mealType}</span>
                          </div>
                        </div>
                        <IconTrash onClick={() => onDelete(meal.id)} />
                      </div>
                      <div className="flex gap-3 mt-2">
                        <span className="text-[12px] font-bold text-[#0a0a0a]">{meal.analysis.calories} cal</span>
                        <span className="text-[12px] text-blue-600 font-medium">P {meal.analysis.macros.protein}</span>
                        <span className="text-[12px] text-amber-600 font-medium">C {meal.analysis.macros.carbs}</span>
                        <span className="text-[12px] text-red-500 font-medium">F {meal.analysis.macros.fat}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {meals.length > 0 && (
          <div className="px-5 pb-[env(safe-area-inset-bottom,16px)] pt-3 border-t border-[#ebe4d6]">
            <button onClick={onClearAll}
              className="w-full py-3 text-red-500 text-[14px] font-semibold rounded-xl border border-red-200 active:bg-red-50 transition-colors">
              Clear All History
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Main App Shell ────────────────────────────────────────────────

export default function Home() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>("onboarding");
  const [profile, setProfile] = useState<UserProfile>({
    name: "", age: "", weight: "", height: "", bodyFat: "", goal: "", physiqueSynced: false,
  });
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [plan, setPlan] = useState<DreamPhysiquePlan | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dreamLoading, setDreamLoading] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    const storedProfile = getStoredProfile();
    const storedMeals = getStoredMeals();
    const storedPlan = getStoredPlan();

    if (storedProfile) {
      setProfile(storedProfile);
      setScreen("dashboard");
    }
    if (storedMeals.length > 0) setMeals(storedMeals);
    if (storedPlan) setPlan(storedPlan);
    setReady(true);
  }, []);

  // Persist meals to session storage
  useEffect(() => {
    if (ready) sessionStorage.setItem("ml_meals", JSON.stringify(meals));
  }, [meals, ready]);

  // Persist profile to localStorage
  useEffect(() => {
    if (ready && profile.name) localStorage.setItem("ml_profile", JSON.stringify(profile));
  }, [profile, ready]);

  // Persist plan to localStorage
  useEffect(() => {
    if (ready && plan) localStorage.setItem("ml_plan", JSON.stringify(plan));
  }, [plan, ready]);

  const handleOnboardingComplete = (p: UserProfile) => {
    setProfile(p);
    localStorage.setItem("ml_profile", JSON.stringify(p));
    setScreen("dashboard");
  };

  const handleSaveMeal = (entry: MealEntry) => {
    setMeals(prev => [entry, ...prev]);
  };

  const handleDeleteMeal = (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
  };

  const handleOpenDreamPhysique = () => {
    const complete = isProfileComplete(profile);
    if (complete && plan) {
      setScreen("dream-summary");
    } else if (complete && !plan) {
      generateDreamPlan(profile);
    } else {
      setScreen("dream-physique");
    }
  };

  const generateDreamPlan = async (p: UserProfile) => {
    setScreen("dream-summary");
    setDreamLoading(true);
    try {
      const res = await fetch("/api/dream-physique", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: p }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPlan(data);
      localStorage.setItem("ml_plan", JSON.stringify(data));
    } catch {
      setScreen("settings");
    } finally {
      setDreamLoading(false);
    }
  };

  const handleDreamFormSubmit = (updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem("ml_profile", JSON.stringify(updated));
    generateDreamPlan(updated);
  };

  const handleSync = () => {
    setProfile(p => {
      const updated = { ...p, physiqueSynced: true };
      localStorage.setItem("ml_profile", JSON.stringify(updated));
      return updated;
    });
  };

  const handleResetProfile = () => {
    localStorage.removeItem("ml_profile");
    localStorage.removeItem("ml_plan");
    sessionStorage.removeItem("ml_meals");
    setProfile({ name: "", age: "", weight: "", height: "", bodyFat: "", goal: "", physiqueSynced: false });
    setMeals([]);
    setPlan(null);
    setScreen("onboarding");
  };

  if (!ready) return <div className="min-h-[100dvh] bg-[#faf7f2]" />;

  // Onboarding has its own full-screen layout
  if (screen === "onboarding") {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  // Header config per screen
  const headerTitle: Record<string, string> = {
    dashboard: "MacroLens",
    scan: "Scan Meal",
    settings: "Settings",
    "dream-physique": "Dream Physique",
    "dream-summary": "Dream Physique",
  };

  const showBackButton = screen !== "dashboard";
  const backTarget: Record<string, Screen> = {
    scan: "dashboard",
    settings: "dashboard",
    "dream-physique": "settings",
    "dream-summary": "settings",
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#faf7f2]">
      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        meals={meals}
        onDelete={handleDeleteMeal}
        onClearAll={() => setMeals([])}
      />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#faf7f2]/90 backdrop-blur-xl border-b border-[#ebe4d6]">
        <div className="max-w-lg mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showBackButton ? (
              <IconBack onClick={() => setScreen(backTarget[screen] || "dashboard")} />
            ) : (
              <IconMenu onClick={() => setSidebarOpen(true)} />
            )}
            <h1 className="text-[17px] font-extrabold text-[#0a0a0a] tracking-tight">{headerTitle[screen]}</h1>
          </div>

          <div className="flex items-center gap-2">
            {screen === "dashboard" && meals.length > 0 && (
              <button onClick={() => setSidebarOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0a0a0a] text-white rounded-full text-[12px] font-bold active:scale-95 transition-transform">
                <IconFlame size={14} />
                {meals.filter(m => new Date(m.timestamp).toDateString() === new Date().toDateString()).reduce((s, m) => s + m.analysis.calories, 0)} cal
              </button>
            )}
            {screen === "dashboard" && (
              <button onClick={() => setScreen("settings")} className="p-2 active:bg-black/5 rounded-xl transition-colors">
                <IconSettings />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-5 py-6 pb-[env(safe-area-inset-bottom,24px)]">
        {screen === "dashboard" && (
          <DashboardScreen
            profile={profile}
            meals={meals}
            plan={plan}
            onScan={() => setScreen("scan")}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        )}

        {screen === "scan" && (
          <ScanScreen
            onBack={() => setScreen("dashboard")}
            onSave={handleSaveMeal}
          />
        )}

        {screen === "settings" && (
          <SettingsScreen
            profile={profile}
            plan={plan}
            onBack={() => setScreen("dashboard")}
            onOpenDreamPhysique={handleOpenDreamPhysique}
            onResetProfile={handleResetProfile}
          />
        )}

        {screen === "dream-physique" && (
          <DreamPhysiqueFormScreen
            profile={profile}
            missingFields={profileMissingFields(profile)}
            onBack={() => setScreen("settings")}
            onSubmit={handleDreamFormSubmit}
          />
        )}

        {screen === "dream-summary" && (
          dreamLoading ? (
            <div className="space-y-4 animate-fade-up">
              <div className="h-8 w-48 rounded-xl animate-shimmer" />
              <div className="h-28 rounded-2xl animate-shimmer" />
              <div className="h-40 rounded-2xl animate-shimmer" />
              <div className="h-24 rounded-2xl animate-shimmer" />
              <div className="h-24 rounded-2xl animate-shimmer" />
            </div>
          ) : plan ? (
            <DreamSummaryScreen
              plan={plan}
              synced={profile.physiqueSynced}
              onSync={handleSync}
              onBack={() => setScreen("settings")}
            />
          ) : null
        )}
      </main>
    </div>
  );
}
