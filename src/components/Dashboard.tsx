import React, { useState } from "react";
import { GameState, getDaysLeft, getDaysPassed, getRoast, Expense } from "../lib/engine";
import { fmt, cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Skull, ShieldCheck, Activity, Target } from "lucide-react";
import { AddExpense } from "./AddExpense";
import { History } from "./History";
import { QuestLog } from "./QuestLog";

interface Props {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
}

export function Dashboard({ state, setState }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [tab, setTab] = useState<"stats" | "history" | "quests">("stats");

  const today = state.simulatedDate || new Date().toISOString().split("T")[0];
  const player = state.player!;
  const daysLeft = getDaysLeft(player.gajiDate, today);
  const daysPassed = getDaysPassed(player.startDate, today);

  const totalSpent = state.expenses.reduce((a, b) => a + b.amount, 0);
  const sisa = player.gaji - totalSpent;
  const isHardMode = state.isHardMode;
  
  const effectiveSisa = isHardMode ? sisa * 0.9 : sisa; // 10% penalty locked
  const burnRate = daysPassed > 0 ? totalSpent / daysPassed : 0;
  
  let score = 100;
  if (daysLeft === 0) {
    score = sisa > 0 ? 100 : 0;
  } else if (burnRate > 0) {
    const needed = burnRate * daysLeft;
    score = Math.min(100, Math.max(0, Math.round((effectiveSisa / needed) * 100)));
  }

  const isPanic = score < 20 || isHardMode;
  const isBossMode = daysLeft > 0 && daysLeft <= 3;
  
  let scoreColor = "text-mint";
  let bgScoreColor = "bg-mint";
  if (score < 70) { scoreColor = "text-yellow-400"; bgScoreColor = "bg-yellow-400"; }
  if (score < 40) { scoreColor = "text-orange-500"; bgScoreColor = "bg-orange-500"; }
  if (isPanic) { scoreColor = "text-danger"; bgScoreColor = "bg-danger"; }

  const roast = getRoast(score, daysLeft, burnRate, effectiveSisa, isHardMode);

  // Time travel function for DEV
  const handleNextDay = () => {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    setState(s => ({ ...s, simulatedDate: d.toISOString().split("T")[0] }));
  };

  return (
    <div className={cn("min-h-screen relative transition-colors duration-1000 font-mono bg-abyss text-white flex flex-col overflow-hidden selection:bg-mint selection:text-black", 
      isHardMode ? "" : isPanic ? "" : "")}>
      
      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-10 scanlines" />
      
      {/* Panic pulse */}
      {(isPanic || isHardMode) && (
        <motion.div
          animate={{ opacity: [0.1, 0.2, 0.1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="fixed inset-0 pointer-events-none bg-danger/10 z-0"
        />
      )}

      {/* Header */}
      <header className="h-16 shrink-0 border-b border-mint/30 flex items-center justify-between px-6 bg-abyss z-10 relative">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-mint flex items-center justify-center bg-mint/10 hidden sm:flex">
            <div className="w-4 h-4 bg-mint animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-mint text-sm sm:text-lg font-bold tracking-tighter leading-none uppercase">Survival Quest</h1>
            <p className="text-[10px] text-mint/60 uppercase">Salary Edition // {player.nama}</p>
          </div>
        </div>
        
        <div className="flex gap-4 sm:gap-8 text-right">
          <div className="hidden sm:block">
            <p className="text-[10px] text-purple">CURRENT RANK</p>
            <p className="text-sm font-bold tracking-widest uppercase">Corporate Thrall</p>
          </div>
          <div className="w-px h-8 bg-white/10 hidden sm:block"></div>
          <div>
            <p className="text-[10px] text-mint">STABILITY SCORE</p>
            <motion.p
              key={score}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={cn("text-sm sm:text-lg font-bold tracking-widest", scoreColor, isPanic && "glitch-text")}
            >
              {score}%
            </motion.p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10">
        
        {/* LEFT SIDEBAR: QUEST LOG (Visible on desktop or when tab is quests) */}
        <aside className={cn("w-full md:w-64 border-r border-white/10 flex flex-col shrink-0 bg-abyss", 
          tab !== "quests" && "hidden md:flex"
        )}>
          <div className="p-4 border-b border-white/10 bg-white/5">
            <h2 className="text-xs font-bold text-purple flex items-center gap-2 uppercase tracking-widest italic">
              <span className="w-2 h-2 bg-purple"></span> Mission Directive
            </h2>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
             <QuestLog state={state} setState={setState} today={today} />
          </div>
        </aside>

        {/* CENTER HUD */}
        <section className={cn("flex-1 flex flex-col relative overflow-y-auto", 
          tab !== "stats" && "hidden md:flex"
        )}>
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(124,92,252,0.05)_0%,transparent_70%)] pointer-events-none"></div>
          
          {/* BOSS STATS */}
          <div className="p-6 md:p-8 flex flex-col items-center">
            <div className="w-full max-w-lg">
              <div className="flex justify-between items-end mb-2">
                 <span className="text-danger text-xs font-bold tracking-[0.2em] uppercase">BOSS: THE VOID (EXPENSES)</span>
                 <span className="text-danger text-lg font-bold">{fmt(totalSpent)}</span>
              </div>
              <div className="h-4 w-full bg-danger/10 border border-danger/30 relative overflow-hidden">
                 <div className="h-full bg-danger shadow-[0_0_15px_rgba(255,0,60,0.5)] transition-all duration-1000" style={{ width: `${Math.min(100, (totalSpent / player.gaji) * 100)}%` }}></div>
                 <div className="absolute top-0 left-0 w-full h-full opacity-20" style={{ background: "linear-gradient(90deg, transparent, white, transparent)" }}></div>
              </div>
            </div>
          </div>

          {/* CENTRAL COUNTDOWN */}
          <div className="flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
            <div className="relative z-10 text-center">
              <div className={cn("absolute -inset-10 rounded-full blur-3xl -z-10", isPanic ? "bg-danger/20" : "bg-mint/5")}></div>
              <p className={cn("text-[12px] tracking-[0.5em] uppercase text-center mb-2", scoreColor)}>Days Remaining</p>
              <div className="text-[100px] md:text-[120px] font-black leading-none text-white tracking-tighter flex justify-center drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                {daysLeft}
              </div>
              <div className="text-center mt-4 border-t border-white/20 pt-4 max-w-sm mx-auto">
                <p className="text-[11px] text-white/40 uppercase italic">System Status: <span className={cn("glow", scoreColor)}>{score < 40 ? "CRITICAL_STABILITY" : "NOMINAL"}</span></p>
                <div className={cn("mt-3 p-3 rounded text-[10px] text-white/70 border bg-black/50 border-white/10",
                   isHardMode && "border-danger/30 text-danger"
                )}>
                  {roast}
                </div>
              </div>
            </div>
          </div>

          {/* PLAYER STATS */}
          <div className="p-6 md:p-8 flex flex-col items-center mt-auto">
            <div className="w-full max-w-lg">
              <div className="flex justify-between items-end mb-2">
                 <span className="text-mint text-xs font-bold tracking-[0.2em] uppercase">PLAYER: {player.nama} (BALANCE)</span>
                 <span className="text-mint text-lg font-bold">{fmt(effectiveSisa)}</span>
              </div>
              <div className="h-4 w-full bg-mint/10 border border-mint/30 relative overflow-hidden">
                 <div className="h-full bg-mint shadow-[0_0_15px_rgba(0,255,157,0.5)] transition-all duration-1000" style={{ width: `${Math.min(100, Math.max(0, (effectiveSisa / player.gaji) * 100))}%` }}></div>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-[9px] text-white/40 uppercase tracking-widest">{burnRate > 0 ? `Est. Survival Time: ${(effectiveSisa / burnRate).toFixed(1)} Days` : "SAFE"}</span>
                <span className={cn("text-[9px] uppercase tracking-widest", burnRate > (effectiveSisa/Math.max(1,daysLeft)) ? "text-danger" : "text-mint")}>Burn Rate: {burnRate > 0 ? fmt(burnRate) + "/d" : "0/d"}</span>
              </div>
              {isHardMode && <div className="text-[9px] text-danger mt-1 uppercase tracking-widest">PENALTY: 10% BALANCE LOCKED</div>}
            </div>
          </div>
          
          {/* TACTICAL BREAKDOWN (Mobile stats) */}
          <div className="px-6 pb-6 w-full max-w-lg mx-auto md:hidden">
            <div className="text-[10px] tracking-widest text-gray-500 font-mono mb-4 text-center">TACTICAL BREAKDOWN</div>
               <div className="space-y-3">
                 {(() => {
                   const stats = state.expenses.reduce((acc, curr) => {
                     acc[curr.cat] = (acc[curr.cat] || 0) + curr.amount;
                     return acc;
                   }, {} as Record<string, number>);
                   const entries = Object.entries(stats).sort((a,b) => b[1] - a[1]);
                   if (entries.length === 0) return <div className="text-xs text-gray-500 text-center py-4">NO DATA</div>;
                   return entries.map(([cat, amt]) => (
                     <div key={cat} className="flex flex-col gap-1">
                       <div className="flex justify-between text-[10px]">
                         <span className="text-white uppercase">{cat}</span>
                         <span className="text-gray-400">{fmt(amt)}</span>
                       </div>
                       <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-purple" style={{ width: `${(amt / totalSpent) * 100}%` }} />
                       </div>
                     </div>
                   ));
                 })()}
               </div>
          </div>
        </section>

        {/* RIGHT SIDEBAR: COMBAT LOG */}
        <aside className={cn("w-full md:w-72 border-l border-white/10 flex flex-col shrink-0 bg-abyss",
          tab !== "history" && "hidden md:flex"
        )}>
          <div className="p-4 border-b border-white/10">
            <h2 className="text-xs font-bold text-danger flex items-center gap-2 uppercase tracking-widest">
              <span className="w-2 h-2 bg-danger animate-pulse"></span> Combat Log
            </h2>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <History expenses={state.expenses} />
          </div>
          <div className="p-4 border-t border-white/10 bg-danger/5 hidden md:block">
            <p className="text-[10px] text-danger font-bold uppercase mb-2">SYSTEM ANALYST LOG</p>
            <p className="text-[11px] leading-relaxed italic text-white/80">
              {daysLeft > 15 && score > 50 ? "Your financial vital signs are stable, but don't get reckless. It's early in the cycle." :
               score < 40 ? "I've noticed your balance is dropping faster than your social standing. Have you considered photosynthesis instead of eating?" :
               "Keep logging. Every missing credit is a step toward the Void."}
            </p>
          </div>
        </aside>

      </main>

      {/* MOBILE TABS */}
      <footer className="h-14 border-t border-white/10 flex items-center md:hidden bg-abyss z-20">
        <button onClick={() => setTab("quests")} className={cn("flex-1 text-[10px] h-full uppercase tracking-widest font-bold", tab === "quests" ? "text-purple border-t-2 border-purple bg-purple/5" : "text-gray-500")}>Quests</button>
        <button onClick={() => setTab("stats")} className={cn("flex-1 text-[10px] h-full uppercase tracking-widest font-bold border-l border-white/10", tab === "stats" ? "text-mint border-t-2 border-mint bg-mint/5" : "text-gray-500")}>HUD</button>
        <button onClick={() => setTab("history")} className={cn("flex-1 text-[10px] h-full uppercase tracking-widest font-bold border-l border-white/10", tab === "history" ? "text-danger border-t-2 border-danger bg-danger/5" : "text-gray-500")}>Logs</button>
      </footer>

      {/* DESKTOP FOOTER */}
      <footer className="h-8 shrink-0 border-t border-white/10 px-6 hidden md:flex items-center justify-between text-[10px] uppercase tracking-widest text-white/30 z-20 bg-abyss">
        <div className="flex gap-6">
          <span>CPU: {isPanic ? "CRITICAL" : "STABLE"}</span>
          <span>STREAK_VAL: {state.streak}</span>
          <span>THREAT_LEVEL: {isHardMode ? "OMEGA" : "STANDARD"}</span>
        </div>
        <div className="flex gap-4">
          <span className="text-purple">ESTIMATED PAYOUT: {new Date(player.gajiDate).toLocaleDateString()}</span>
          <span className="text-white/60">ID: {player.nama}</span>
        </div>
      </footer>

      {/* DEV Panel */}
      <div className="fixed top-2 right-2 z-50 flex gap-2 hidden md:flex">
         <button onClick={handleNextDay} className="text-[8px] bg-white/10 text-white font-mono px-2 py-1 rounded hover:bg-white/20 border border-white/10">DEV: +1 DAY ({today})</button>
      </div>

      {/* Add Expense Button */}
      <button 
        onClick={() => setShowAdd(true)}
        className={cn("fixed bottom-20 md:bottom-12 right-6 md:right-12 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 active:scale-95 z-40 border", 
          isHardMode ? "bg-danger text-black border-danger shadow-[0_0_20px_rgba(255,0,60,0.6)]" : "bg-mint text-black border-mint shadow-[0_0_20px_rgba(0,255,157,0.4)]"
        )}
      >
        <Plus size={24} />
      </button>

      <AnimatePresence>
        {showAdd && <AddExpense onClose={() => setShowAdd(false)} onAdd={(exp) => setState(s => ({ ...s, expenses: [...s.expenses, exp] }))} state={state} />}
      </AnimatePresence>
    </div>
  );
}
