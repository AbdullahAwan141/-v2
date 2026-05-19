import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell, BellOff, Clock } from 'lucide-react';
import { Subtask, CategoryType } from '../../types';
import { CATEGORIES } from '../../constants';

interface EditSubtaskModalProps {
  editingSubtask: { hour: number; subtaskId: string } | null;
  onClose: () => void;
  subtasks: Subtask[];
  updateSubtaskDetails: (hour: number, subtaskId: string, updates: Partial<Subtask>) => void;
}

export const EditSubtaskModal = ({ editingSubtask, onClose, subtasks, updateSubtaskDetails }: EditSubtaskModalProps) => {
  if (!editingSubtask) return null;
  const currentSt = subtasks.find(s => s.id === editingSubtask.subtaskId);

  return (
    <AnimatePresence>
      {editingSubtask && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0f1115]/90 backdrop-blur-md p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-[#1a1c23] border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">Edit Sub-routine</h3>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-2 block">Routine Title</label>
                <input type="text" id="edit-subtask-text" defaultValue={currentSt?.text} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-[#cfb991]/50 outline-none transition-all shadow-inner" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-2 block">Start minute</label>
                  <input type="number" id="edit-subtask-start" min="0" max="59" defaultValue={currentSt?.startTime?.split(':')[1]} className="w-full bg-[#0a0a0a]/90 border border-white/10 rounded-2xl p-4 text-white font-mono focus:border-[#cfb991]/50 outline-none transition-all shadow-inner" />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-2 block">End minute</label>
                  <input type="number" id="edit-subtask-end" min="1" max="60" defaultValue={currentSt?.endTime?.split(':')[1]?.replace(':00', '60')} className="w-full bg-[#0a0a0a]/90 border border-white/10 rounded-2xl p-4 text-white font-mono focus:border-[#cfb991]/50 outline-none transition-all shadow-inner" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-2 block">Duration (min)</label>
                  <div className="relative">
                    <input type="number" id="edit-subtask-duration" defaultValue={currentSt?.duration} className="w-full bg-[#0a0a0a]/90 border border-white/10 rounded-2xl p-4 pl-12 text-white font-mono focus:border-[#cfb991]/50 outline-none transition-all shadow-inner" />
                    <Clock className="w-4 h-4 text-white/20 absolute left-4 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-2 block">Reminder</label>
                  <button 
                    id="edit-subtask-reminder"
                    data-enabled={currentSt?.reminder}
                    onClick={(e) => {
                      const btn = e.currentTarget;
                      const enabled = btn.getAttribute('data-enabled') === 'true';
                      btn.setAttribute('data-enabled', (!enabled).toString());
                      btn.classList.toggle('border-[#cfb991]/50', !enabled);
                      btn.classList.toggle('bg-[#cfb991]/10', !enabled);
                      btn.querySelector('.reminder-icon-on')?.classList.toggle('hidden', enabled);
                      btn.querySelector('.reminder-icon-off')?.classList.toggle('hidden', !enabled);
                    }}
                    className={`w-full flex items-center justify-center gap-3 bg-[#0a0a0a]/90 border ${currentSt?.reminder ? 'border-[#cfb991]/50 bg-[#cfb991]/10' : 'border-white/10'} rounded-2xl p-4 text-white transition-all shadow-inner`}
                  >
                    <Bell className={`w-4 h-4 reminder-icon-on ${currentSt?.reminder ? '' : 'hidden'}`} />
                    <BellOff className={`w-4 h-4 reminder-icon-off ${currentSt?.reminder ? 'hidden' : ''}`} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      {currentSt?.reminder ? 'Enabled' : 'Disabled'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-white/20 font-bold mb-3 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button key={cat.id} onClick={() => updateSubtaskDetails(editingSubtask.hour, editingSubtask.subtaskId, { category: cat.id })} className={`px-3 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${(currentSt?.category || 'none') === cat.id ? 'bg-white/10 border-white/40 text-white' : 'bg-[#0a0a0a]/90 black/20 border-white/5 text-white/30 hover:bg-white/5'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cat.color}`}></span>
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#0a0a0a]/90 black/20 border-t border-white/5 flex gap-3">
              <button onClick={onClose} className="flex-1 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white/30 hover:text-white transition-all">Cancel</button>
              <button onClick={() => {
                  const text = (document.getElementById('edit-subtask-text') as HTMLInputElement).value;
                  const startMin = (document.getElementById('edit-subtask-start') as HTMLInputElement).value;
                  const endMin = (document.getElementById('edit-subtask-end') as HTMLInputElement).value;
                  const duration = parseInt((document.getElementById('edit-subtask-duration') as HTMLInputElement).value);
                  const reminder = document.getElementById('edit-subtask-reminder')?.getAttribute('data-enabled') === 'true';
                  
                  const hStr = editingSubtask.hour % 12 || 12;
                  const nextHStr = (editingSubtask.hour + 1) % 12 || 12;
                  const displayStart = `${hStr}:${startMin.padStart(2, '0')}`;
                  const displayEnd = endMin === '60' ? `${nextHStr}:00` : `${hStr}:${endMin.padStart(2, '0')}`;

                  updateSubtaskDetails(editingSubtask.hour, editingSubtask.subtaskId, { 
                    text, 
                    startTime: displayStart, 
                    endTime: displayEnd,
                    duration,
                    reminder
                  });
                  onClose();
                }} 
                className="flex-[2] py-4 rounded-2xl bg-[#cfb991] hover:bg-[#EEDC9A] text-white text-xs font-bold uppercase tracking-[0.2em] shadow-xl shadow-[#cfb991]/20 transition-all active:scale-95"
              >
                Save Protocol
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
