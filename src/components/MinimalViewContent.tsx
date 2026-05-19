import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Clock, Sparkles, TrendingUp } from 'lucide-react';
import { DailyTheme, Task, ProtocolSettings } from '../types';
import { BlockCountdown, TemporalProgressBar } from './Markers';
import { formatHour } from '../lib/utils';

interface MinimalViewContentProps {
  currentDateObj: Date;
  dateStr: string;
  dailyThemes: Record<string, DailyTheme>;
  stats: {
    focusMinutes: number;
    earnedLeisure: number;
    isDebtCleared: boolean;
    temporalDebt: number;
    activeDebt: number;
    availableCredit: number;
  };
  dayTasks: Record<number, Task>;
  actualHour: number;
  isToday: boolean;
  setSelectedHour: (hour: number) => void;
  setViewDensity: (v: 'complex' | 'minimal') => void;
  setActiveAsideTab: (t: 'hour' | 'master' | 'yield' | 'settings') => void;
}

export const MinimalViewContent = ({
  currentDateObj,
  dateStr,
  dailyThemes,
  stats,
  dayTasks,
  actualHour,
  isToday,
  setSelectedHour,
  setViewDensity,
  setActiveAsideTab
}: MinimalViewContentProps) => {
  const { focusMinutes, earnedLeisure, isDebtCleared, temporalDebt, activeDebt, availableCredit } = stats;
  const isWastedAlert = temporalDebt > 0 && !isDebtCleared;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-16 max-w-[800px] w-full py-20"
    >
      <div className="space-y-4">
        <h1 className="text-4xl sm:text-5xl font-serif italic text-white tracking-tight">
           {currentDateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </h1>
        <div className="flex flex-col items-center gap-2">
           <span className="text-[10px] font-black uppercase text-[#cfb991]/40 tracking-[0.4em]">Current Mandate</span>
           <p className="text-2xl font-serif italic text-[#cfb991]">
             {dailyThemes[dateStr]?.text || 'No objective set for today.'}
           </p>
        </div>
      </div>

      <div className="w-full max-w-[500px]">
        <div className={`p-8 rounded-[40px] border transition-all duration-700 ${isWastedAlert ? 'bg-[#8B0000]/5 border-[#8B0000]/30 shadow-[0_20px_60px_rgba(139,0,0,0.2)]' : 'bg-black/40 border-[#cfb991]/20 shadow-[0_20px_60px_rgba(0,0,0,0.3)]'}`}>
          <div className="flex justify-between items-center mb-4">
             <span className="text-[10px] font-black uppercase text-white/30 tracking-[0.3em]">Temporal Reservoir</span>
             <span className={`text-2xl font-mono ${availableCredit >= 0 ? 'text-[#cfb991]' : 'text-[#8B0000]'}`}>
               {availableCredit > 0 ? `+${availableCredit}m` : `${availableCredit}m`}
             </span>
          </div>
          {isWastedAlert && (
            <div className="mb-6 flex flex-col items-center gap-1 animate-pulse">
               <div className="flex items-center gap-2 text-[#8B0000]">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Protocol Violated</span>
               </div>
               <p className="text-[9px] text-[#8B0000]/60 uppercase tracking-widest leading-relaxed">
                  Temporal breakdown detected. Credits Locked.
               </p>
            </div>
          )}
          <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden mb-4 shadow-inner">
             <div 
               className={`h-full transition-all duration-1000 ${isDebtCleared ? 'bg-white shadow-[0_0_15px_white]' : 'bg-[#cfb991]'}`} 
               style={{ width: `${Math.max(0, Math.min(100, (availableCredit / Math.max(1, earnedLeisure)) * 100))}%` }}
             ></div>
          </div>
          <div className="flex justify-center gap-6 text-[10px] font-mono text-white/20 uppercase tracking-[0.2em]">
             <span>{focusMinutes}m Focused</span>
             <span>{earnedLeisure}m Yield</span>
          </div>
        </div>
      </div>

      <div className="space-y-8 w-full max-w-[600px]">
         <div className="space-y-2">
           <span className="text-[10px] font-black uppercase text-white/20 tracking-[0.5em]">Current Sequence</span>
           <div className="flex justify-center items-baseline gap-4">
              <span className="text-6xl font-serif italic text-white">{formatHour(actualHour).time}</span>
              <span className="text-xl font-mono text-white/20 uppercase tracking-widest">{formatHour(actualHour).ampm}</span>
           </div>
         </div>

         <div className="bg-white/[0.03] border border-white/5 p-12 rounded-[50px] relative overflow-hidden group">
            <div className="absolute inset-0 bg-[#cfb991]/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl pointer-events-none"></div>
            <div className="relative z-10 space-y-6">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[9px] font-black uppercase text-[#cfb991]/40 tracking-[0.3em]">Active Directive</span>
                <h2 className="text-3xl font-serif italic text-[#cfb991]">
                  {dayTasks[actualHour].text || 'Establishing Order...'}
                </h2>
              </div>
              
              <div className="flex flex-col items-center gap-6 w-full max-w-[300px] mx-auto">
                 <div className="flex items-center gap-4">
                    <Clock className="w-4 h-4 text-[#cfb991]/40" />
                    <BlockCountdown active={isToday} />
                 </div>
                 <TemporalProgressBar active={isToday} size="large" />
              </div>

              <div className="pt-6 flex justify-center">
                 <button 
                   onClick={() => {
                      setSelectedHour(actualHour);
                      setViewDensity('complex');
                   }}
                   className="px-8 py-3 rounded-full bg-[#cfb991]/10 border border-[#cfb991]/30 text-[#cfb991] text-[10px] font-black uppercase tracking-[0.3em] hover:bg-[#cfb991] hover:text-black transition-all"
                 >
                   Manage Sequence
                 </button>
              </div>
            </div>
         </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => {
            setViewDensity('complex');
            setActiveAsideTab('yield');
          }}
          className="group flex flex-col items-center gap-4 transition-all opacity-40 hover:opacity-100"
        >
          <div className="p-4 bg-white/5 border border-white/10 rounded-full group-hover:scale-110 transition-transform text-[#cfb991]">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase text-white/30 tracking-[0.4em]">Academic Yield</span>
        </button>
      </div>
    </motion.div>
  );
};
