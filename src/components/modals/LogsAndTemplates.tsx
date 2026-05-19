import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertTriangle, Clock, Trash2, Plus, LayoutList, Save, Download } from 'lucide-react';
import { WastedLog, DayTemplate } from '../../types';

interface WastedLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayWastedLogs: WastedLog[];
  deleteWastedLog: (id: string) => void;
  addWastedLog: (reason: string, timeLost: string) => void;
}

export const WastedLogModal = ({ isOpen, onClose, dayWastedLogs, deleteWastedLog, addWastedLog }: WastedLogModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0a0b]/95 backdrop-blur-xl p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-[#111216] border border-[#8B0000]/30 rounded-[40px] w-full max-w-2xl h-[85vh] flex flex-col overflow-hidden shadow-[0_0_100px_rgba(139,0,0,0.2)]">
            <div className="p-8 border-b border-[#8B0000]/10 flex items-center justify-between bg-[#8B0000]/5 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-[#8B0000]/10 flex items-center justify-center border border-[#8B0000]/20 shadow-inner">
                  <AlertTriangle className="w-5 h-5 text-[#8B0000]/70" />
                </div>
                <h2 className="text-2xl font-serif italic tracking-wide text-[#8B0000]">Time Wasted Log</h2>
              </div>
              <button onClick={onClose} className="p-2 bg-[#8B0000]/10 rounded-lg text-[#8B0000]/50 hover:text-[#8B0000] hover:bg-[#8B0000]/20 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto custom-scrollbar flex-grow min-h-[300px] p-6 bg-[#0c0d10]">
              <AnimatePresence>
                {dayWastedLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center text-[#8B0000]/40 py-24 px-12">
                    <div className="w-16 h-16 rounded-full bg-[#8B0000]/5 flex items-center justify-center mb-4 border border-[#8B0000]/10 shadow-[0_0_30px_rgba(239,68,68,0.05)]">
                      <AlertTriangle className="w-8 h-8 opacity-40" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-widest text-[#8B0000]/40">Clean Focus</p>
                    <p className="text-xs mt-2 opacity-60">No distractions logged today. Keep harvesting productivity.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dayWastedLogs.map((log) => (
                      <motion.div key={log.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="flex items-center justify-between p-4 bg-[#14151a] border border-[#8B0000]/20 rounded-2xl group hover:border-[#8B0000]/40 hover:bg-[#8B0000]/[0.02] transition-all duration-300 shadow-lg">
                        <div className="flex items-center gap-4 w-full">
                           <div className="bg-[#8B0000]/10 text-[#8B0000] px-4 py-2 rounded-xl font-mono text-xs font-bold shrink-0 flex flex-col items-center justify-center min-w-[80px] border border-[#8B0000]/20 shadow-inner">
                              {log.timeLost}
                              <span className="text-[8px] opacity-50 uppercase tracking-tighter mt-0.5">Wasted</span>
                           </div>
                           <div className="flex-grow min-w-0 pr-4">
                             <div className="text-[#8B0000]/90 text-sm font-medium truncate">{log.reason}</div>
                             <div className="flex items-center gap-2 mt-1.5">
                                <Clock className="w-3 h-3 text-[#8B0000]/30" />
                                <span className="text-[#8B0000]/40 font-mono text-[10px] tracking-tight">System Logged: {log.loggedAt}</span>
                             </div>
                           </div>
                        </div>
                        <button onClick={() => deleteWastedLog(log.id)} className="opacity-0 group-hover:opacity-100 p-2.5 text-[#8B0000]/40 hover:text-[#8B0000] hover:bg-[#8B0000]/10 rounded-xl transition-all shadow-xl active:scale-95">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-[#8B0000]/10 bg-[#0f1014] shadow-2xl">
              <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const reasonInput = form.elements.namedItem('reason') as HTMLInputElement;
                    const durationInput = form.elements.namedItem('duration') as HTMLInputElement;
                    addWastedLog(reasonInput.value, durationInput.value);
                    reasonInput.value = '';
                    durationInput.value = '';
                  }}
                  className="flex flex-col gap-3 sm:gap-4"
                >
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative w-full sm:w-32 lg:w-36 shrink-0 group">
                      <Clock className="w-4 h-4 text-[#8B0000]/40 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#8B0000] transition-colors" />
                      <input type="text" name="duration" className="w-full bg-[#1c1d22] border border-[#8B0000]/30 text-[#8B0000]/90 text-sm rounded-2xl py-3.5 pl-11 pr-4 focus:outline-none focus:border-[#8B0000]/50 focus:ring-1 focus:ring-[#8B0000]/30 transition-all font-mono placeholder:text-[#8B0000]/30 shadow-inner" placeholder="30m" autoComplete="off" required />
                    </div>
                    <div className="relative flex-grow group">
                      <AlertTriangle className="w-4 h-4 text-[#8B0000]/40 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#8B0000] transition-colors" />
                      <input type="text" name="reason" className="w-full bg-[#1c1d22] border border-[#8B0000]/30 text-[#8B0000]/90 text-sm rounded-2xl py-3.5 pl-11 pr-4 focus:outline-none focus:border-[#8B0000]/50 focus:ring-1 focus:ring-[#8B0000]/30 transition-all placeholder:text-[#8B0000]/30 shadow-inner" placeholder="Distraction description..." autoComplete="off" required />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 rounded-2xl bg-[#8B0000]/10 hover:bg-[#8B0000]/20 text-[#8B0000] border border-[#8B0000]/20 hover:border-[#8B0000]/50 transition-all font-bold uppercase text-[10px] tracking-widest shrink-0 flex items-center justify-center gap-2 shadow-lg shadow-[#8B0000]/20 active:scale-95">
                    <Plus className="w-4 h-4" /> Log Wasted Time
                  </button>
                </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: DayTemplate[];
  saveDayAsTemplate: (name: string) => void;
  applyTemplate: (template: DayTemplate) => void;
  deleteTemplate: (id: string) => void;
}

export const TemplateModal = ({ isOpen, onClose, templates, saveDayAsTemplate, applyTemplate, deleteTemplate }: TemplateModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0f1115]/90 backdrop-blur-md p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-[#1a1c23] border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <LayoutList className="w-5 h-5 text-[#EEDC9A]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Schedule Blueprints</h3>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="bg-[#cfb991]/5 border border-[#cfb991]/20 p-4 sm:p-6 rounded-2xl">
                <div className="flex flex-col gap-1 mb-4">
                  <h4 className="text-xs font-bold text-[#EEDC9A] uppercase tracking-widest">Snapshot Current Day</h4>
                  <p className="text-[10px] text-white/40">Save this structure as a reusable template.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input type="text" id="template-name-input" placeholder="Template name (e.g. Work Day)" className="flex-grow bg-[#0a0a0a]/90 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-[#cfb991]/50 outline-none" />
                  <button onClick={() => {
                      const input = document.getElementById('template-name-input') as HTMLInputElement;
                      if(input.value) {
                        saveDayAsTemplate(input.value);
                        input.value = '';
                      }
                    }} 
                    className="bg-[#cfb991] hover:bg-[#EEDC9A] text-white px-6 py-3 sm:py-0 rounded-xl text-xs font-bold uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white/20 uppercase tracking-widest">Saved Blueprints</h4>
                {templates.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl">
                    <LayoutList className="w-10 h-10 text-white/5 mx-auto mb-3" />
                    <p className="text-xs text-white/20">No templates saved yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {templates.map(t => (
                      <div key={t.id} className="bg-white/[0.03] border border-white/5 p-4 rounded-2xl group hover:border-[#cfb991]/30 transition-all">
                        <div className="flex items-center justify-between mb-4">
                           <div className="font-bold text-white text-sm tracking-tight">{t.name}</div>
                           <button onClick={() => deleteTemplate(t.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-white/20 hover:text-[#8B0000] transition-all">
                             <Trash2 className="w-4 h-4" />
                           </button>
                        </div>
                        <button onClick={() => applyTemplate(t)} className="w-full py-2 bg-white/5 hover:bg-[#cfb991] hover:text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 transition-all flex items-center justify-center gap-2">
                          <Download className="w-3 h-3" /> Apply Blueprint
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
