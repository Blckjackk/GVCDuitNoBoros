import React, { useState } from "react";
import { PlayerData } from "../lib/engine";
import { fmt } from "../lib/utils";

interface SetupProps {
  onStart: (player: PlayerData) => void;
}

export function Setup({ onStart }: SetupProps) {
  const [nama, setNama] = useState("");
  const [gaji, setGaji] = useState("");
  const [gajiDate, setGajiDate] = useState("");

  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const g = parseInt(gaji.replace(/\D/g, ""));
    if (!nama || !g || !gajiDate) return;
    const startDate = new Date().toISOString().split("T")[0];
    onStart({ nama, gaji: g, gajiDate, startDate });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#050505] font-mono selection:bg-mint selection:text-black">
      <div className="absolute inset-0 pointer-events-none z-50 opacity-10 scanlines"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,255,157,0.05)_0%,transparent_70%)] pointer-events-none"></div>
      
      <div className="w-full max-w-md relative z-10 p-8 border border-white/10 bg-white/5">
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 border border-mint flex items-center justify-center bg-mint/10">
              <div className="w-3 h-3 bg-mint animate-pulse"></div>
            </div>
          </div>
          <div className="text-[10px] tracking-[4px] text-mint mb-2">SYSTEM INITIALIZATION</div>
          <div className="text-4xl font-black leading-none text-white mb-2 tracking-tighter uppercase flex justify-center gap-2">
            SURVIVAL <span className="text-danger glow-danger">QUEST</span>
          </div>
          <div className="text-[10px] text-white/40 uppercase tracking-widest">
            Salary Edition // Connect user
          </div>
        </div>

        <form onSubmit={handleSetup} className="flex flex-col gap-6">
          <div>
            <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 uppercase">Identifier ID (Name)</label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="e.g. USER_01"
              className="w-full bg-[#111116] border border-white/10 p-3 text-white text-sm font-sans outline-none focus:border-mint focus:bg-mint/5 focus:shadow-[0_0_10px_rgba(0,255,157,0.2)] transition-all placeholder:text-white/20"
            />
          </div>
          <div>
            <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 uppercase">Initial Credits (Salary)</label>
            <input
              type="text"
              value={gaji}
              onChange={(e) => setGaji(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 5000000"
              className="w-full bg-[#111116] border border-white/10 p-3 text-white text-sm font-sans outline-none focus:border-mint focus:bg-mint/5 focus:shadow-[0_0_10px_rgba(0,255,157,0.2)] transition-all placeholder:text-white/20"
            />
            {gaji && (
              <div className="text-xs text-mint mt-2 font-mono glow">
                {fmt(parseInt(gaji) || 0)}
              </div>
            )}
          </div>
          <div>
            <label className="text-[10px] text-white/50 tracking-[2px] block mb-2 uppercase">Next Supply Drop (Payday)</label>
            <input
              type="date"
              value={gajiDate}
              onChange={(e) => setGajiDate(e.target.value)}
              style={{ colorScheme: "dark" }}
              className="w-full bg-[#111116] border border-white/10 p-3 text-white text-sm font-sans outline-none focus:border-mint focus:bg-mint/5 focus:shadow-[0_0_10px_rgba(0,255,157,0.2)] transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={!nama || !gaji || !gajiDate}
            className="w-full bg-mint text-black border-transparent p-4 text-xs font-bold cursor-pointer font-mono tracking-widest mt-4 opacity-100 disabled:opacity-40 hover:bg-white hover:shadow-[0_0_15px_rgba(0,255,157,0.6)] transition-all active:scale-[0.98] uppercase"
          >
            Initiate Survival
          </button>
        </form>
      </div>
    </div>
  );
}
