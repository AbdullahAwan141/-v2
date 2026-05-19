import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Target } from 'lucide-react';
import { CategoryType, DailyTheme } from '../../types';
import { CATEGORIES } from '../../constants';

interface DailyMandateModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr: string;
  dailyThemes: Record<string, DailyTheme>;
  saveDailyMandate: (text: string, theme: CategoryType) => void;
}

export const DailyMandateModal = ({ isOpen, onClose, dateStr, dailyThemes, saveDailyMandate }: DailyMandateModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0a0b]/95 backdrop-blur-xl p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-[#111216] border border-[#cfb991]/20 rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-[#cfb991]/10 flex items-center justify-center border border-[#cfb991]/20">
                  <Target className="w-5 h-5 text-[#cfb991]" />
                </div>
                <h2 className="text-xl font-serif italic tracking-wide text-white">The Daily Mandate</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 space-y-8 bg-[#0c0d10]">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-[#cfb991]/40 font-black mb-3 block">Primary Objective</label>
                <textarea id="mandate-text" defaultValue={dailyThemes[dateStr]?.text} placeholder="What is the singular focus for this temporal cycle?" className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 text-white text-lg font-serif italic focus:border-[#cfb991]/40 outline-none transition-all placeholder:text-white/10 min-h-[120px] resize-none" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest text-[#cfb991]/40 font-black mb-4 block">Visual Theme</label>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => (
                    <button key={cat.id} onClick={() => {
                        const textarea = document.getElementById('mandate-text') as HTMLTextAreaElement;
                        saveDailyMandate(textarea.value, cat.id);
                      }} 
                      className={`flex items-center gap-3 p-4 rounded-2xl border transition-all hover:bg-white/5 ${dailyThemes[dateStr]?.theme === cat.id ? 'bg-[#cfb991]/10 border-[#cfb991]/40 text-white' : 'bg-white/[0.02] border-white/5 text-white/40'}`}
                    >
                      <div className={`w-2 h-2 rounded-full ${cat.color}`}></div>
                      <span className="text-[10px] font-bold uppercase tracking-widest">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
