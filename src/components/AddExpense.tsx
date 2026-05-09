import { useState } from "react";
import { CATEGORIES, MOODS, Expense, GameState } from "../lib/engine";
import { fmt, cn } from "../lib/utils";
import { motion } from "motion/react";
import { X } from "lucide-react";

export function AddExpense({ onClose, onAdd, state }: { onClose: () => void, onAdd: (e: Expense) => void, state: GameState }) {
  const [amount, setAmount] = useState("");
  const [cat, setCat] = useState(CATEGORIES[0].id);
  const [mood, setMood] = useState(MOODS[0].id);
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    const amt = parseInt(amount.replace(/\D/g, ""));
    if (!amt) return;
    
    // Check if we use the simulated date or actual date
    const d = new Date();
    // we use the simulated date for logic, so let's attach to that day
    const simulatedDate = state.simulatedDate || d.toISOString().split("T")[0];

    onAdd({
      id: "exp-" + Date.now().toString(),
      amount: amt,
      cat: cat as any,
      mood: mood as any,
      note,
      date: simulatedDate,
      timestamp: Date.now(),
    });
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center sm:items-center p-0 sm:p-4 font-mono"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-full max-w-md bg-[#050505] border border-white/10 p-6 flex flex-col gap-6 relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-danger"></div>
        <div className="flex justify-between items-center mb-2">
           <div className="text-xs font-mono tracking-widest text-danger font-bold uppercase">Log Expenditure</div>
           <button onClick={onClose} className="p-2 border border-white/10 hover:bg-white/10 transition-colors"><X size={16} className="text-white" /></button>
        </div>

        <div>
          <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 font-mono uppercase">Credit Damage</label>
          <input
            autoFocus
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 25000"
            className="w-full bg-[#ff003c]/10 border-l-2 border-danger p-4 text-white text-2xl font-mono outline-none focus:bg-[#ff003c]/20 transition-all font-bold placeholder:text-danger/30"
          />
          {amount && <div className="text-xs text-danger mt-2 font-mono glow-danger uppercase">Damage: -{fmt(parseInt(amount) || 0)}</div>}
        </div>

        <div>
          <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 font-mono uppercase">Vector (Category)</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} className={cn(
                "px-3 py-2 text-[10px] font-mono transition-all border uppercase",
                cat === c.id ? "bg-purple/20 border-purple text-purple font-bold shadow-[0_0_10px_rgba(124,92,252,0.3)]" : "bg-black border-white/10 text-gray-500 hover:border-white/30 hover:text-white"
              )}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 font-mono uppercase">Emotional State (Mood)</label>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(m => (
              <button key={m.id} onClick={() => setMood(m.id)} className={cn(
                "px-3 py-2 text-[10px] font-mono transition-all border uppercase",
                mood === m.id ? "bg-orange-500/20 border-orange-500 text-orange-400 font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]" : "bg-black border-white/10 text-gray-500 hover:border-white/30 hover:text-white"
              )}>
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 font-mono uppercase">Log Note (Optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Nasi gila"
            className="w-full bg-[#111116] border border-white/10 p-3 text-white text-sm font-sans outline-none focus:border-white/30 transition-all placeholder:text-gray-600"
          />
        </div>

        <button 
          onClick={handleSubmit}
          disabled={!amount}
          className="w-full bg-danger text-black border-transparent p-4 text-xs font-bold cursor-pointer font-mono tracking-widest mt-2 disabled:opacity-30 hover:bg-white hover:text-black transition-all shadow-[0_0_15px_rgba(255,0,60,0.4)] hover:shadow-[0_0_20px_rgba(255,255,255,0.6)] uppercase"
        >
          Confirm Damage
        </button>

      </motion.div>
    </motion.div>
  );
}
