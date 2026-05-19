import React from 'react';
import { motion } from 'motion/react';
import { Calendar, ChevronLeft, ChevronRight, AlertTriangle, PieChart, Target, Clock, Activity, Save, Settings, Sparkles, X } from 'lucide-react';
import { CategoryType, NeuralLog, DailyTheme } from '../types';
import { CATEGORIES } from '../constants';

interface HeaderProps {
  isWastedAlertGlobal: boolean;
  isRestoredGlobal: boolean;
  activeDebtToday: number;
  setAlertDismissedForDebt: (val: number | null) => void;
  alertDismissedForDebt: number | null;
  currentDateObj: Date;
  dateStr: string;
  shiftDay: (num: number) => void;
  jumpToToday: () => void;
  isToday: boolean;
  dailyThemes: Record<string, DailyTheme>;
  setIsMandateModalOpen: (val: boolean) => void;
  viewDensity: 'complex' | 'minimal';
  setViewDensity: (val: 'complex' | 'minimal') => void;
  setIsWastedLogOpen: (val: boolean) => void;
  setIsScreenTimeOpen: (val: boolean) => void;
  setIsCompareViewOpen: (val: boolean) => void;
  setIsNeuralLogOpen: (val: boolean) => void;
  neuralLogs: NeuralLog[];
  setNeuralLogs: (logs: NeuralLog[]) => void;
  setIsTemplateModalOpen: (val: boolean) => void;
  setIsProtocolSettingsOpen: (val: boolean) => void;
}

export const Header = ({
  isWastedAlertGlobal,
  isRestoredGlobal,
  activeDebtToday,
  setAlertDismissedForDebt,
  currentDateObj,
  dateStr,
  shiftDay,
  jumpToToday,
  isToday,
  dailyThemes,
  setIsMandateModalOpen,
  viewDensity,
  setViewDensity,
  setIsWastedLogOpen,
  setIsScreenTimeOpen,
  setIsCompareViewOpen,
  setIsNeuralLogOpen,
  neuralLogs,
  setNeuralLogs,
  setIsTemplateModalOpen,
  setIsProtocolSettingsOpen
}: HeaderProps) => {
  return (
    <>
      {/* Protocol Violation Overlay Alert */}
      <header className={`sticky top-0 z-[150] bg-[#0a0a0a]/95 border-b backdrop-blur-3xl transition-all duration-700 ${isWastedAlertGlobal ? 'mt-12 border-[#8B0000]/50 shadow-[0_10px_50px_rgba(139,0,0,0.3)]' : isRestoredGlobal ? 'border-[#cfb991] shadow-[0_10px_50px_rgba(207,185,145,0.3)]' : 'border-[#cfb991]/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'}`}>
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-4 md:py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center md:items-start text-center md:text-left">
            <h1 className="text-2xl sm:text-3xl font-serif italic tracking-wide text-[#f0ebe1] flex items-center gap-3">
              <Calendar className="w-6 h-6 text-[#cfb991]" strokeWidth={1.2} />
              Bespoke Timeline
            </h1>
            <p className="text-[#cfb991]/50 font-sans font-light text-[9px] sm:text-[10px] tracking-[0.4em] mt-2 uppercase hidden md:block">
              {isToday ? 'Present Moment Active' : 'Orchestrating the Future'}
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-4 w-full md:w-auto">
            <div className="flex flex-col lg:flex-row items-center gap-4">
              {/* Interface Density Toggle */}
              <div className="flex items-center gap-3 bg-black/40 border border-[#cfb991]/10 px-3 py-1.5 rounded-xl">
                <span className="text-[8px] font-black uppercase text-[#cfb991]/40 tracking-[0.2em] hidden sm:block">UI Density</span>
                <div 
                  onClick={() => setViewDensity(viewDensity === 'complex' ? 'minimal' : 'complex')}
                  className="relative w-44 h-9 bg-[#0a0a0a] rounded-lg border border-white/5 p-1 cursor-pointer group hover:border-[#cfb991]/30 transition-all"
                >
                  <motion.div 
                    className="absolute bg-[#cfb991] shadow-[0_0_15px_rgba(207,185,145,0.4)] rounded-md h-[26px] top-1"
                    initial={false}
                    animate={{ 
                      left: viewDensity === 'complex' ? '4px' : 'calc(50% + 1px)',
                      width: 'calc(50% - 5px)' 
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                  <div className="relative flex h-full items-center z-10 text-[7px] md:text-[8px] font-black uppercase tracking-widest text-center">
                    <div className={`flex-1 ${viewDensity === 'complex' ? 'text-black' : 'text-white/30'} transition-colors duration-500`}>Complex</div>
                    <div className={`flex-1 ${viewDensity === 'minimal' ? 'text-black' : 'text-white/30'} transition-colors duration-500`}>Minimal</div>
                  </div>
                </div>
              </div>

              {viewDensity === 'complex' ? (
                <div className="flex items-center gap-4 bg-black/40 border border-[#cfb991]/10 px-4 py-2 rounded-2xl w-full sm:w-auto">
                  <div className="flex items-center gap-4">
                    <button onClick={() => shiftDay(-1)} className="p-1.5 rounded-lg hover:bg-white/5 text-[#cfb991]/40 hover:text-[#cfb991] transition-all active:scale-90">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="text-xs sm:text-sm font-serif italic text-white/90 min-w-[120px] text-center tracking-wider">
                      {currentDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                    <button onClick={() => shiftDay(1)} className="p-1.5 rounded-lg hover:bg-white/5 text-[#cfb991]/40 hover:text-[#cfb991] transition-all active:scale-90">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="h-px sm:h-6 w-full sm:w-px bg-[#cfb991]/10 sm:mx-2"></div>
                  <button 
                    onClick={() => setIsMandateModalOpen(true)}
                    className="flex flex-col items-center sm:items-start group sm:min-w-[140px] px-2 py-1 sm:p-0 hover:bg-white/5 sm:hover:bg-transparent rounded-lg transition-all w-full sm:w-auto"
                  >
                    <span className="text-[9px] font-black text-[#cfb991]/40 uppercase tracking-[0.2em] group-hover:text-[#cfb991]/60 transition-colors">The Daily Mandate</span>
                    <span className="font-serif italic text-sm text-[#cfb991] group-hover:text-white transition-colors truncate max-w-[200px]">
                      {dailyThemes[dateStr]?.text || 'Set Objective...'}
                    </span>
                    <span className="text-[8px] font-mono text-white/20 mt-0.5 sm:hidden xl:block opacity-0 group-hover:opacity-100 transition-opacity">
                      {dailyThemes[dateStr]?.theme ? CATEGORIES.find(c => c.id === dailyThemes[dateStr]?.theme)?.label : 'Click to define'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-8 px-6 py-2">
                   <button 
                     onClick={() => shiftDay(0)}
                     className="text-[10px] font-black uppercase text-[#cfb991]/60 hover:text-[#cfb991] tracking-[0.3em] transition-all"
                   >
                     Focus Now
                   </button>
                   <button 
                     onClick={() => setIsCompareViewOpen(true)}
                     className="text-[10px] font-black uppercase text-white/30 hover:text-white/60 tracking-[0.3em] transition-all"
                   >
                     History
                   </button>
                   <button 
                     onClick={() => setIsProtocolSettingsOpen(true)}
                     className="text-[10px] font-black uppercase text-white/30 hover:text-white/60 tracking-[0.3em] transition-all"
                   >
                     Settings
                   </button>
                </div>
              )}
            </div>
            
            {viewDensity === 'complex' && (
              <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 z-40">
                <button
                  onClick={() => setIsWastedLogOpen(true)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B0000]/10 border border-[#8B0000]/30 text-[#8B0000]/80 text-[10px] font-bold uppercase tracking-widest hover:bg-[#8B0000]/20 hover:text-[#8B0000] transition-all shadow-sm active:scale-95 group hover:-translate-y-0.5"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span className="hidden xl:inline">Waste Log</span>
                </button>
                <button
                  onClick={() => setIsScreenTimeOpen(true)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400/80 text-[10px] font-bold uppercase tracking-widest hover:bg-blue-500/20 hover:text-blue-400 transition-all shadow-sm active:scale-95 group hover:-translate-y-0.5"
                >
                  <PieChart className="w-4 h-4" />
                  <span className="hidden xl:inline">Screen</span>
                </button>
                <button
                  onClick={() => setIsCompareViewOpen(true)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/50 text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all shadow-sm active:scale-95 group hover:-translate-y-0.5"
                >
                  <Target className="w-4 h-4" />
                  <span className="hidden xl:inline">Compare</span>
                </button>
                {!isToday && (
                  <button
                    onClick={jumpToToday}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#cfb991]/10 border border-[#cfb991]/30 text-[#EEDC9A]/80 text-[10px] font-bold uppercase tracking-widest hover:bg-[#cfb991]/20 hover:text-[#cfb991] transition-all shadow-sm active:scale-95 group hover:-translate-y-0.5"
                  >
                    <Clock className="w-4 h-4" />
                    <span className="hidden xl:inline">Return to Present</span>
                  </button>
                )}
                <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block"></div>
                
                <div className="flex items-center gap-2 bg-black/40 border border-[#cfb991]/10 p-1 rounded-2xl">
                  <button
                    onClick={() => {
                      setIsNeuralLogOpen(true);
                      if (neuralLogs.some(l => !l.read)) {
                        setNeuralLogs(neuralLogs.map(l => ({ ...l, read: true })));
                      }
                    }}
                    className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl border-none transition-all active:scale-95 group relative ${neuralLogs.some(l => !l.read) ? 'bg-[#cfb991]/10 text-[#cfb991]' : 'bg-transparent text-[#cfb991]/70 hover:bg-white/5 hover:text-[#cfb991]'}`}
                  >
                    <Activity className={`w-4 h-4 ${neuralLogs.some(l => !l.read) ? 'animate-pulse' : ''}`} />
                    <span className="hidden xl:inline">System Log</span>
                    {neuralLogs.some(l => !l.read) && (
                      <span className="absolute top-1 right-2 w-2 h-2 bg-[#8B0000] rounded-full"></span>
                    )}
                  </button>
                  <button
                    onClick={() => setIsTemplateModalOpen(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-transparent text-[#cfb991]/70 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 hover:text-[#cfb991] transition-all active:scale-95 group"
                  >
                    <Save className="w-4 h-4" />
                    <span className="hidden xl:inline">Blueprints</span>
                  </button>
                  <button
                    onClick={() => setIsProtocolSettingsOpen(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-transparent text-[#cfb991]/70 text-[10px] font-bold uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all active:scale-95 group"
                  >
                   <Settings className="w-4 h-4" />
                   <span className="hidden xl:inline">Protocol</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};
