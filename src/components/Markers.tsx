import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export const TemporalProgressBar = ({ active, size = 'default' }: { active: boolean; size?: 'default' | 'large' }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) return;
    const update = () => {
      const now = new Date();
      const p = ((now.getMinutes() * 60 + now.getSeconds()) / 3600) * 100;
      setProgress(p);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [active]);

  if (!active) return null;

  if (size === 'large') {
    return (
      <div className="relative w-full h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-[#cfb991] shadow-[0_0_15px_#cfb991]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "tween", ease: "linear" }}
        />
      </div>
    );
  }

  return (
    <div 
      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#cfb991]/30 to-[#cfb991]/5 pointer-events-none transition-all duration-1000 z-0"
      style={{ height: `${progress}%` }}
    />
  );
};

export const BlockCountdown = ({ active }: { active: boolean }) => {
  const [time, setTime] = useState("");

  useEffect(() => {
    if (!active) return;
    const update = () => {
      const now = new Date();
      setTime(`${String(59 - now.getMinutes()).padStart(2, '0')}:${String(59 - now.getSeconds()).padStart(2, '0')}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [active]);

  if (!active) return null;

  return (
    <div className={`text-[#cfb991] font-mono text-xl tabular-nums`}>
      {time}
    </div>
  );
};
