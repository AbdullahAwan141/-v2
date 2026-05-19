import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Target } from 'lucide-react';
import { CategoryType, ScreenTimeLog, WastedLog, Task } from '../../types';
import { parseWastedDuration } from '../../lib/utils';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  compareDate1: string;
  setCompareDate1: (d: string) => void;
  compareDate2: string;
  setCompareDate2: (d: string) => void;
  calculateCategoryStats: (date: string) => any[];
  screenTimeData: Record<string, ScreenTimeLog[]>;
}

export const ComparisonModal = ({
  isOpen, onClose, compareDate1, setCompareDate1, compareDate2, setCompareDate2, 
  calculateCategoryStats, screenTimeData
}: ComparisonModalProps) => {
  return (
    <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0b0d]/95 backdrop-blur-xl p-0 sm:p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-[#0f1115] w-full max-w-6xl min-h-screen sm:min-h-0 sm:rounded-[2.5rem] border border-white/5 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-6 sm:p-8 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-[#cfb991]/10 rounded-2xl border border-[#cfb991]/20">
                    <Target className="w-6 h-6 text-[#cfb991]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif italic tracking-wide text-[#f0ebe1]">Neural Comparison</h2>
                    <p className="text-[10px] text-white/30 font-mono mt-1 uppercase tracking-wider">Cross-Day Temporal Analysis</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-3 bg-white/5 rounded-2xl text-white/30 hover:text-white hover:bg-white/10 transition-all active:scale-95">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 sm:p-12 flex-grow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 sm:gap-24">
                  {/* Date 1 Column */}
                  <div className="space-y-8">
                    <div className="flex flex-col gap-3">
                      <label className="text-[10px] font-black text-[#cfb991]/40 uppercase tracking-[0.3em]">Temporal Point Alpha</label>
                      <input 
                        type="date" 
                        value={compareDate1}
                        onChange={(e) => setCompareDate1(e.target.value)}
                        className="bg-black/40 border-b-2 border-[#cfb991] py-4 text-2xl font-serif italic text-white outline-none w-full"
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex justify-between items-center">
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Total Screen Time</span>
                        <span className="font-mono text-sm text-blue-400 font-bold">{(screenTimeData[compareDate1] || []).reduce((sum, log) => sum + parseWastedDuration(log.duration), 0)}m</span>
                      </div>
                      {calculateCategoryStats(compareDate1).map(stat => stat.minutes > 0 ? (
                        <div key={stat.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${stat.color} shadow-lg shadow-white/10`}></div>
                            <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{stat.label}</span>
                          </div>
                          <span className="font-mono text-sm text-[#cfb991] font-bold">{stat.hoursDisplay}h</span>
                        </div>
                      ) : null)}
                    </div>
                  </div>

                  {/* Date 2 Column */}
                  <div className="space-y-8">
                    <div className="flex flex-col gap-3">
                      <label className="text-[10px] font-black text-[#cfb991]/40 uppercase tracking-[0.3em]">Temporal Point Beta</label>
                      <input 
                        type="date" 
                        value={compareDate2}
                        onChange={(e) => setCompareDate2(e.target.value)}
                        className="bg-black/40 border-b-2 border-white/20 py-4 text-2xl font-serif italic text-white outline-none w-full"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex justify-between items-center">
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Total Screen Time</span>
                        <span className="font-mono text-sm text-blue-400 font-bold">{(screenTimeData[compareDate2] || []).reduce((sum, log) => sum + parseWastedDuration(log.duration), 0)}m</span>
                      </div>
                      {calculateCategoryStats(compareDate2).map(stat => stat.minutes > 0 ? (
                        <div key={stat.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${stat.color} shadow-lg shadow-white/10`}></div>
                            <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{stat.label}</span>
                          </div>
                          <span className="font-mono text-sm text-[#cfb991] font-bold">{stat.hoursDisplay}h</span>
                        </div>
                      ) : null)}
                    </div>
                  </div>
                </div>

                {/* Comparison Insights */}
                <div className="mt-16 sm:mt-24 p-8 sm:p-12 bg-white/[0.02] border border-white/5 rounded-[2.5rem] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#cfb991]/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                  <div className="relative z-10">
                     <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] mb-8 text-center sm:text-left">Delta Report</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
                        <div className="space-y-2">
                           <span className="text-[10px] font-mono text-white/20 uppercase">Core Delta (Focus)</span>
                           <div className="text-3xl font-black text-white">
                              {Math.abs((calculateCategoryStats(compareDate1).find(s => s.id === 'focus')?.minutes || 0) - (calculateCategoryStats(compareDate2).find(s => s.id === 'focus')?.minutes || 0))}m
                           </div>
                           <p className="text-[10px] text-white/30 italic">Variation in deep concentration phases between selected points.</p>
                        </div>
                        <div className="space-y-2">
                           <span className="text-[10px] font-mono text-white/20 uppercase">Wasted Efficiency Delta</span>
                           <div className="text-3xl font-black text-[#8B0000]">
                              {Math.abs((calculateCategoryStats(compareDate1).find(s => s.id === 'waste')?.minutes || 0) - (calculateCategoryStats(compareDate2).find(s => s.id === 'waste')?.minutes || 0))}m
                           </div>
                           <p className="text-[10px] text-white/30 italic">Shift in resource leakage through distractions.</p>
                        </div>
                        <div className="space-y-2">
                           <span className="text-[10px] font-mono text-white/20 uppercase">Digital Exposure Delta</span>
                           <div className="text-3xl font-black text-blue-400">
                              {Math.abs(
                                (screenTimeData[compareDate1] || []).reduce((sum, log) => sum + parseWastedDuration(log.duration), 0) - 
                                (screenTimeData[compareDate2] || []).reduce((sum, log) => sum + parseWastedDuration(log.duration), 0)
                              )}m
                           </div>
                           <p className="text-[10px] text-white/30 italic">Variation in total screen time between selected points.</p>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
  );
};
