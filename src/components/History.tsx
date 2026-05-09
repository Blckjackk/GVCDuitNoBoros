import { Expense, CATEGORIES, MOODS } from "../lib/engine";
import { fmt, cn } from "../lib/utils";

export function History({ expenses }: { expenses: Expense[] }) {
  if (expenses.length === 0) {
    return (
      <div className="p-8 text-center border border-white/5 bg-white/5 opacity-50">
        <div className="text-3xl mb-2">📭</div>
        <div className="text-xs text-white/50 font-mono">NO COMBAT DATA FOUND...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {[...expenses].reverse().map(e => {
        const cat = CATEGORIES.find(c => c.id === e.cat);
        const mood = MOODS.find(m => m.id === e.mood);
        const isRecovery = e.amount < 0; // If any game mechanics add money? We assume all are expenses for now
        const colorClass = "text-danger";
        const bgClass = "bg-danger/5 border-danger";
        
        return (
          <div key={e.id} className="flex gap-3 relative">
            <div className="text-[9px] text-white/20 pt-1 font-mono shrink-0 whitespace-nowrap">
              {new Date(e.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="flex-1">
              <div className={cn("text-[10px] font-bold uppercase mb-1", colorClass)}>
                !! DAMAGE TAKEN !! <span className="text-white/30 lowercase font-normal ml-1">({mood?.label})</span>
              </div>
              <div className={cn("p-2 border-l-2 transition-colors", bgClass)}>
                <div className="text-[11px] font-bold leading-none text-white">
                  {cat?.label} {e.note && <span className="text-white/50 font-normal"> - {e.note}</span>}
                </div>
                <div className={cn("text-xs mt-1 glow-danger font-mono font-bold", colorClass)}>
                  -{fmt(e.amount)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
