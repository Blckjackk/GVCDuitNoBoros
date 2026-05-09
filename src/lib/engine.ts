export type Category = "makan" | "transport" | "hiburan" | "belanja" | "tagihan" | "lainnya";
export type Mood = "lapar" | "bosen" | "stress" | "happy" | "impulsif";

export interface Expense {
  id: string;
  amount: number;
  cat: Category;
  mood: Mood;
  note: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface PlayerData {
  nama: string;
  gaji: number;
  gajiDate: string; // YYYY-MM-DD
  startDate: string; // YYYY-MM-DD
}

export interface Quest {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  completed: boolean;
  failed: boolean;
}

export interface GameState {
  player: PlayerData | null;
  expenses: Expense[];
  quests: Quest[];
  streak: number;
  failedStreak: number;
  isHardMode: boolean;
  simulatedDate: string | null; // For DEV time travel
}

export const CATEGORIES = [
  { id: "makan", label: "Makan", icon: "🍜", color: "text-amber-500" },
  { id: "transport", label: "Transport", icon: "🛵", color: "text-blue-500" },
  { id: "hiburan", label: "Hiburan", icon: "🎮", color: "text-purple-500" },
  { id: "belanja", label: "Belanja", icon: "🛍️", color: "text-pink-500" },
  { id: "tagihan", label: "Tagihan", icon: "📄", color: "text-red-500" },
  { id: "lainnya", label: "Lainnya", icon: "💸", color: "text-emerald-500" },
];

export const MOODS = [
  { id: "lapar", label: "Lapar", icon: "😤" },
  { id: "bosen", label: "Bosen", icon: "😑" },
  { id: "stress", label: "Stress", icon: "😰" },
  { id: "happy", label: "Happy", icon: "😄" },
  { id: "impulsif", label: "Impulsif", icon: "🤑" },
];

export function getDaysLeft(gajiDate: string, todayDateStr: string) {
  const today = new Date(todayDateStr);
  const target = new Date(gajiDate);
  const diff = Math.ceil((target.getTime() - today.getTime()) / 86400000);
  return Math.max(0, diff);
}

export function getDaysPassed(startDate: string, todayDateStr: string) {
  const today = new Date(todayDateStr);
  const start = new Date(startDate);
  return Math.max(1, Math.ceil((today.getTime() - start.getTime()) / 86400000));
}

/// The Cyber-Brutalist Roast System
export function getRoast(score: number, daysLeft: number, burnRate: number, sisa: number, isHardMode: boolean) {
  if (isHardMode) {
    if (score < 20) return "💀 SYSTEM COLLAPSE IMMINENT. YOU ARE BLEEDING CREDITS. SURVIVAL UNLIKELY.";
    return "⚠️ HARD MODE ENGAGED. BUDGET LOCKED. STOP SPENDING OR PERISH.";
  }
  
  if (score >= 70) return `[STATUS OK] SURVIVAL HORIZON: ${daysLeft} DAYS. DO NOT GET COMFORTABLE.`;
  if (score >= 40) return `[WARNING] TRAJECTORY UNSAFE. STABILITY COMPROMISED.`;
  if (score >= 20) {
    const habitsHari = burnRate > 0 ? Math.floor(sisa / burnRate) : daysLeft;
    return `[DANGER] VOID APPROACHING. FUNDS DEPLETE IN ${habitsHari} DAYS. GAJIAN IS ${daysLeft} DAYS AWAY.`;
  }
  return `[CRITICAL] PANIC STATE. DEBT AVOIDANCE REQUIRED. ABORT ALL NON-ESSENTIAL EXPENDITURES.`;
}

export function generateQuest(expenses: Expense[], dateStr: string): Quest {
  // Analyze expenses to generate a targeted quest
  const recentExpenses = expenses.slice(-10);
  const foodCount = recentExpenses.filter(e => e.cat === "makan").length;
  const impulsifCount = recentExpenses.filter(e => e.mood === "impulsif").length;

  let text = "SURVIVE TODAY: Track every single expense without fail.";
  if (impulsifCount >= 2) {
    text = "IMPULSE CONTROL: 0 'Impulsif' expenses logged today.";
  } else if (foodCount >= 3) {
    text = "RATION RECOVERY: Eat home-cooked food. Log 0 'Makan' expenses today.";
  }

  return {
    id: `quest-${dateStr}`,
    date: dateStr,
    text,
    completed: false,
    failed: false,
  };
}
