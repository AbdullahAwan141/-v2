import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, PieChart, Clock, Trash2, Plus } from 'lucide-react';
import { ScreenTimeLog } from '../../types';

interface ScreenTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayScreenTimeLogs: ScreenTimeLog[];
  deleteScreenTimeLog: (id: string) => void;
  addScreenTimeLog: (appName: string, duration: string) => void;
}

export const ScreenTimeModal = ({ isOpen, onClose, dayScreenTimeLogs, deleteScreenTimeLog, addScreenTimeLog }: ScreenTimeModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0a0b]/95 backdrop-blur-xl p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-[#111216] border border-blue-500/30 rounded-[40px] w-full max-w-2xl h-[85vh] flex flex-col overflow-hidden shadow-[0_0_100px_rgba(59,130,246,0.1)]">
            <div className="p-8 border-b border-blue-500/10 flex items-center justify-between bg-blue-500/5 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-inner">
                  <PieChart className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="text-2xl font-serif italic tracking-wide text-blue-400">Screen Time Audit</h2>
              </div>
              <button onClick={onClose} className="p-2 bg-blue-500/10 rounded-lg text-blue-400/50 hover:text-blue-400 hover:bg-blue-500/20 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto custom-scrollbar flex-grow min-h-[300px] p-6 bg-[#0c0d10]">
              {dayScreenTimeLogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-blue-400/40 py-24 px-12">
                  <PieChart className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-sm font-bold uppercase tracking-widest">No App Usage Logged</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dayScreenTimeLogs.map((log) => (
                    <motion.div key={log.id} className="flex items-center justify-between p-4 bg-[#14151a] border border-blue-500/10 rounded-2xl group hover:border-blue-500/40 transition-all">
                       <div className="flex items-center gap-4">
                          <div className="bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg font-mono text-xs font-bold">{log.duration}</div>
                          <div>
                            <div className="text-white/80 text-sm font-medium">{log.appName}</div>
                            <div className="text-white/20 font-mono text-[9px] mt-0.5">Audit Time: {log.loggedAt}</div>
                          </div>
                       </div>
                       <button onClick={() => deleteScreenTimeLog(log.id)} className="opacity-0 group-hover:opacity-100 p-2 text-white/20 hover:text-blue-400 transition-all">
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-blue-500/10 bg-[#0f1014]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.target as HTMLFormElement;
                  const appInput = form.elements.namedItem('appName') as HTMLInputElement;
                  const durInput = form.elements.namedItem('duration') as HTMLInputElement;
                  addScreenTimeLog(appInput.value, durInput.value);
                  appInput.value = '';
                  durInput.value = '';
                }}
                className="flex gap-3"
              >
                <input type="text" name="duration" placeholder="30m" className="w-24 bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 text-sm font-mono focus:border-blue-500/50 outline-none" required />
                <input type="text" name="appName" placeholder="App Name (e.g. YouTube)" className="flex-grow bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:border-blue-500/50 outline-none" required />
                <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 rounded-xl transition-all active:scale-95">
                  <Plus className="w-5 h-5" />
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
