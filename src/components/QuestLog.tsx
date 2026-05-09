import React from "react";
import { GameState } from "../lib/engine";
import { cn } from "../lib/utils";

interface Props {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  today: string;
}

export function QuestLog({ state, setState, today }: Props) {
  
  const handleComplete = (id: string) => {
    setState(s => {
      let nextHardMode = s.isHardMode;
      let nextStreak = s.streak + 1;
      let nextFailed = 0; // Reset failed streak
      
      // If hard mode is engaged, check if streak >= 2 to break out
      if (nextHardMode && nextStreak >= 2) {
        nextHardMode = false;
        nextStreak = 0; // Reset streak upon Breaking Hard Mode? Or keep it? Let's reset for fresh start.
      }
      
      return {
        ...s,
        quests: s.quests.map(q => q.id === id ? { ...q, completed: true } : q),
        streak: nextStreak,
        failedStreak: nextFailed,
        isHardMode: nextHardMode
      };
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* STABILITY SCORE COMPONENT - Added from design */}
      <div className="border border-white/10 p-4 bg-white/5 mb-2">
        <div className="flex justify-between text-[10px] mb-1">
          <span className="text-white/40 uppercase">System Integrity</span>
          <span className={cn(state.isHardMode ? "text-danger" : "text-mint")}>{state.isHardMode ? "CRITICAL" : "NOMINAL"}</span>
        </div>
        <div className="flex justify-between text-[10px] mb-1 mt-3">
          <span className="text-white/40 uppercase">Survival Streak</span>
          <span className="text-mint font-bold">{state.streak} DAYS</span>
        </div>
        <div className="flex justify-between text-[10px] mb-1 mt-1">
          <span className="text-white/40 uppercase">Failure Streak</span>
          <span className={cn(state.failedStreak >= 3 ? "text-danger" : "text-orange-500", "font-bold")}>{state.failedStreak}/3</span>
        </div>
      </div>

      {state.quests.slice().reverse().map(q => {
        const isToday = q.date === today;
        const isActive = isToday && !q.completed && !q.failed;
        
        if (isActive) {
          return (
            <div key={q.id} className="border border-purple/50 p-3 bg-purple/5 transition-all">
              <p className="text-[10px] text-purple mb-1">ACTIVE MISSION {isToday ? "(TODAY)" : ""}</p>
              <h3 className="text-xs font-bold leading-tight uppercase mb-2">Daily Directive</h3>
              <p className="text-[9px] text-white/50 leading-relaxed mb-3 font-sans truncate">{q.text}</p>
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-mint">REWARD: STREAK + 1</span>
                <button 
                  onClick={() => handleComplete(q.id)}
                  className="w-5 h-5 border border-purple flex items-center justify-center hover:bg-purple/20 transition-colors"
                >
                   <div className="w-2.5 h-2.5 bg-transparent hover:bg-purple"></div>
                </button>
              </div>
            </div>
          );
        }

        if (q.completed) {
          return (
            <div key={q.id} className="border border-white/10 p-3 bg-white/5 opacity-50 transition-all">
              <p className="text-[10px] text-white/50 mb-1">COMPLETED</p>
              <h3 className="text-xs font-bold leading-tight uppercase mb-1">Daily Directive</h3>
              <p className="text-[9px] text-white/50 leading-relaxed mb-3 font-sans truncate">{q.text}</p>
              <div className="flex justify-between items-center">
                 <span className="text-[9px] text-mint glow">STREAK SECURED</span>
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#00ff9d" strokeWidth="4"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
            </div>
          );
        }

        if (q.failed) {
          return (
            <div key={q.id} className="border border-danger/50 p-3 bg-danger/5 opacity-60 transition-all">
              <p className="text-[10px] text-danger mb-1">MISSION FAILED</p>
              <h3 className="text-xs font-bold leading-tight uppercase mb-1">Daily Directive</h3>
              <p className="text-[9px] text-white/50 leading-relaxed mb-3 font-sans truncate">{q.text}</p>
              <div className="flex justify-between items-center">
                 <span className="text-[9px] text-danger glow-danger">STREAK BROKEN</span>
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff003c" strokeWidth="4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </div>
            </div>
          );
        }
        
        return null;
      })}
    </div>
  );
}
