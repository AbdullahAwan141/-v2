import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ChevronRight, Sparkles, Activity } from 'lucide-react';
import { ProtocolSettings } from '../types';

interface StatsDashboardProps {
  stats: {
    focusMinutes: number;
    earnedLeisure: number;
    isDebtCleared: boolean;
    temporalDebt: number;
    activeDebt: number;
    availableCredit: number;
  };
  protocolSettings: ProtocolSettings;
  setIsNeuralLogOpen: (val: boolean) => void;
}

export const StatsDashboard = ({ stats, protocolSettings, setIsNeuralLogOpen }: StatsDashboardProps) => {
  const { focusMinutes, earnedLeisure, isDebtCleared, temporalDebt, activeDebt, availableCredit } = stats;
  const isWastedAlert = temporalDebt > 0 && !isDebtCleared;
  const hasCredit = availableCredit > 0;

  return (
    <div className="w-full relative z-20 md:px-0">
      <div className="flex flex-col md:flex-row items-stretch gap-6 max-w-[1200px] mx-auto">
        {isDebtCleared && (
          <div className="absolute inset-0 bg-[#cfb991] animate-pulse opacity-5 rounded-3xl pointer-events-none mix-blend-screen" />
        )}
        
        {/* Temporal Credit Widget */}
        <div className={`flex-1 ${isDebtCleared ? 'bg-[#cfb991]/10 border-[#cfb991]/40 shadow-[0_0_30px_rgba(207,185,145,0.1)]' : 'bg-black/40 border-white/5 backdrop-blur-md'} border p-6 rounded-3xl relative overflow-hidden flex flex-col justify-center transition-all duration-700 ${activeDebt > 0 ? 'grayscale opacity-70' : ''}`}>
          <div className="flex justify-between items-center mb-6">
             <h4 className={`text-[13px] font-serif italic tracking-wide ${isDebtCleared ? 'text-[#cfb991]' : 'text-white/60'}`}>Temporal Credit Pool</h4>
             <span className={`text-xl font-mono font-bold tracking-tighter ${availableCredit > 0 ? 'text-[#cfb991]' : isWastedAlert ? 'text-[#8B0000]' : 'text-white/20'}`}>
               {availableCredit > 0 ? `+${availableCredit}m` : `${availableCredit}m`}
             </span>
          </div>
          <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden mb-4 relative shadow-inner">
             {activeDebt > 0 && (
               <div 
                 className="absolute top-0 right-0 h-full bg-[#8B0000] shadow-[0_0_10px_#8B0000]"
                 style={{ width: `${Math.min(100, (activeDebt / Math.max(1, protocolSettings.wastedTimeThreshold * 2)) * 100)}%` }}
               ></div>
             )}
             <div 
               className={`h-full transition-all duration-1000 ease-out ${isDebtCleared ? 'bg-white shadow-[0_0_15px_white]' : 'bg-gradient-to-r from-[#cfb991]/40 to-[#cfb991]'}`} 
               style={{ width: `${Math.max(0, Math.min(100, (availableCredit / Math.max(1, earnedLeisure)) * 100))}%` }}
             ></div>
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-white/30 uppercase tracking-widest">
             <div className="flex gap-4">
                <span><strong className="text-white/50">{focusMinutes}m</strong> Focus</span>
                <span><strong className="text-white/50">{earnedLeisure}m</strong> Yield</span>
             </div>
             {activeDebt > 0 && <span className="text-[#8B0000] font-mono tabular-nums font-black text-sm tracking-widest animate-pulse border-b border-[#8B0000]/30 pb-0.5">-{activeDebt}m DEBT</span>}
          </div>
        </div>

        {/* System Insights */}
        <div className={`flex-1 border p-6 rounded-3xl flex flex-col justify-center transition-all duration-700 ${isWastedAlert ? 'bg-[#8B0000]/5 border-[#8B0000]/40 shadow-[inset_0_0_20px_rgba(139,0,0,0.1)]' : isDebtCleared ? 'bg-[#cfb991]/5 border-[#cfb991]/40' : 'bg-black/40 border-white/5 backdrop-blur-md'}`}>
          <h4 className="text-[14px] font-serif italic text-white/40 hover:text-[#cfb991] mb-3 cursor-pointer transition-colors flex items-center gap-1 w-fit group" onClick={() => setIsNeuralLogOpen(true)}>
            System Insights <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
          </h4>
          {isWastedAlert ? (
            <p className="text-xs text-[#8B0000] font-bold uppercase tracking-widest leading-relaxed">
              PROTOCOL VIOLATED: Resource leak at <span className="font-mono text-[#ff4444] text-sm tabular-nums underline decoration-wavy underline-offset-4">{temporalDebt}m</span>. 
              <br/>
              <span className="text-[10px] opacity-60 font-medium normal-case mt-1 block">Leisure credits locked. 2hr Focus Streak required for reset.</span>
            </p>
          ) : isDebtCleared ? (
            <p className="text-xs text-[#EEDC9A] italic font-serif leading-relaxed">
              REDEMPTION ARCHIVED: 120min consecutive focus detected. Temporal debt zeroed. System restored to nominal operating capacity.
            </p>
          ) : hasCredit ? (
            <p className="text-xs text-[#cfb991] italic font-serif leading-relaxed flex items-center gap-3">
              <Sparkles className="w-4 h-4 animate-pulse" />
              FOCUS QUOTA ACHIEVED: You have earned {availableCredit} minutes of guilt-free Leisure time. Credit available for use.
            </p>
          ) : (
            <p className="text-xs text-white/30 italic font-serif leading-relaxed mt-1">
              System nominal. Maintain focus density to unlock temporal credit sequences.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
