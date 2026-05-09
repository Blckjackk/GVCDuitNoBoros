import { useEffect, useState } from "react";
import { GameState, generateQuest } from "./engine";

export function useGameStore() {
  const [state, setState] = useState<GameState>(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem("survival_finance");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved game state:", e);
      }
    }
    
    const today = new Date().toISOString().split("T")[0];
    
    return {
      player: null,
      expenses: [],
      quests: [],
      streak: 0,
      failedStreak: 0,
      isHardMode: false,
      simulatedDate: today,
    };
  });

  useEffect(() => {
    localStorage.setItem("survival_finance", JSON.stringify(state));
  }, [state]);
  
  // Simulation: Daily Tick (check for missed quests, gen new ones)
  useEffect(() => {
    if (!state.player) return;
    
    const today = state.simulatedDate || new Date().toISOString().split("T")[0];
    let needsUpdate = false;
    let nextState = { ...state };
    
    // Check if we have unhandled quests from past days
    const handledQuests = nextState.quests.map(q => {
      if (q.date < today && !q.completed && !q.failed) {
        needsUpdate = true;
        // The quest wasn't completed in time -> failed!
        let newFailedStreak = nextState.failedStreak + 1;
        let newStreak = 0;
        let isHardMode = nextState.isHardMode;
        
        if (newFailedStreak >= 3) {
          isHardMode = true;
        }
        
        nextState.failedStreak = newFailedStreak;
        nextState.streak = newStreak;
        nextState.isHardMode = isHardMode;
        
        return { ...q, failed: true };
      }
      return q;
    });
    
    if (needsUpdate) {
      nextState.quests = handledQuests;
    }
    
    // Check if we need a quest for today
    const hasQuestToday = nextState.quests.some(q => q.date === today);
    if (!hasQuestToday) {
      nextState.quests = [...nextState.quests, generateQuest(nextState.expenses, today)];
      needsUpdate = true;
    }
    
    if (needsUpdate) {
      setState(nextState);
    }
    
  }, [state.simulatedDate, state.player, state.quests, state.expenses, state.failedStreak, state.streak, state.isHardMode]);

  return [state, setState] as const;
}
