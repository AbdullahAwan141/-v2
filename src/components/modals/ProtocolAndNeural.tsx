import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Activity, Target, Settings, BellRing } from 'lucide-react';
import { NeuralLog, ProtocolSettings } from '../../types';

interface NeuralLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  neuralLogs: NeuralLog[];
}

export const NeuralLogModal = ({ isOpen, onClose, neuralLogs }: NeuralLogModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a0a0b]/95 backdrop-blur-xl p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-[#111216] border border-[#cfb991]/20 rounded-[40px] w-full max-w-xl h-[70vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <Activity className="w-5 h-5 text-[#cfb991]" />
                <h2 className="text-xl font-serif italic tracking-wide text-white">System Activity Log</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-grow overflow-y-auto p-8 space-y-6 custom-scrollbar bg-[#0c0d10]">
              {neuralLogs.length === 0 ? (
                <div className="text-center py-20 text-white/20 font-serif italic">No system events recorded.</div>
              ) : (
                [...neuralLogs].reverse().map(log => (
                  <div key={log.id} className={`p-5 rounded-2xl border transition-all ${log.type === 'warning' ? 'bg-[#8B0000]/10 border-[#8B0000]/20' : log.type === 'reward' ? 'bg-[#cfb991]/10 border-[#cfb991]/20' : 'bg-white/[0.03] border-white/5'}`}>
                    <div className="flex justify-between items-start mb-2">
                       <span className={`text-[9px] font-black uppercase tracking-widest ${log.type === 'warning' ? 'text-[#ff4444]' : log.type === 'reward' ? 'text-[#cfb991]' : 'text-white/40'}`}>{log.type} event</span>
                       <span className="text-[8px] font-mono text-white/20">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className={`text-xs leading-relaxed ${log.type === 'warning' ? 'text-[#ff4444]/80' : 'text-white/80'}`}>{log.message}</p>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface ProtocolSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  protocolSettings: ProtocolSettings;
  setProtocolSettings: (settings: ProtocolSettings) => void;
}

export const ProtocolSettingsModal = ({ isOpen, onClose, protocolSettings, setProtocolSettings }: ProtocolSettingsModalProps) => {
    return (
        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[310] flex items-center justify-center bg-[#0a0a0b]/95 backdrop-blur-xl p-4">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-[#111216] border border-[#cfb991]/20 rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Settings className="w-5 h-5 text-[#cfb991]" />
                    <h2 className="text-xl font-serif italic tracking-wide text-white">System Protocol</h2>
                  </div>
                  <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-8 space-y-8 bg-[#0c0d10]">
                  <div className="space-y-4">
                     <label className="flex justify-between text-[10px] font-black uppercase text-[#cfb991]/40 tracking-[0.2em]">
                        Daily Waste Threshold <span>{protocolSettings.wastedTimeThreshold}m</span>
                     </label>
                     <input type="range" min="0" max="180" step="15" value={protocolSettings.wastedTimeThreshold} onChange={(e) => setProtocolSettings({...protocolSettings, wastedTimeThreshold: parseInt(e.target.value)})} className="w-full accent-[#cfb991] h-1 bg-white/5 rounded-full appearance-none cursor-pointer" />
                  </div>
                  <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl space-y-6">
                     <div className="flex flex-col gap-1">
                       <h4 className="text-[10px] font-black uppercase text-white/40 tracking-widest">Temporal Yield Ratio</h4>
                       <p className="text-[9px] text-white/20 italic font-serif">Focus duration to Leisure credits earned.</p>
                     </div>
                     <div className="flex items-center gap-4">
                        <div className="flex-1 space-y-2 text-center">
                           <input type="number" value={protocolSettings.focusToRewardRatioFocus} onChange={(e) => setProtocolSettings({...protocolSettings, focusToRewardRatioFocus: parseInt(e.target.value)})} className="bg-black/40 border border-white/10 rounded-xl w-full py-3 text-center text-sm font-mono" />
                           <span className="text-[8px] font-black uppercase text-white/20 tracking-widest">Min Focus</span>
                        </div>
                        <div className="text-[#cfb991]/20">:</div>
                        <div className="flex-1 space-y-2 text-center">
                           <input type="number" value={protocolSettings.focusToRewardRatioReward} onChange={(e) => setProtocolSettings({...protocolSettings, focusToRewardRatioReward: parseInt(e.target.value)})} className="bg-black/40 border border-white/10 rounded-xl w-full py-3 text-center text-sm font-mono" />
                           <span className="text-[8px] font-black uppercase text-white/20 tracking-widest">Min Yield</span>
                        </div>
                     </div>
                  </div>
                  <button onClick={onClose} className="w-full py-4 rounded-2xl bg-[#cfb991] text-black text-xs font-black uppercase tracking-[0.3em] shadow-xl shadow-[#cfb991]/10 transform active:scale-95 transition-all">Submit Protocol</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
    );
};
