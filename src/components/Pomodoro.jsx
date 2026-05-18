import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Brain, Coffee, Volume2 } from 'lucide-react';

export default function Pomodoro({ onSessionComplete }) {
  const [mode, setMode] = useState('focus'); // 'focus' or 'break'
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  const totalDuration = mode === 'focus' ? 25 * 60 : 5 * 60;

  // Synthesize custom sound alarm using browser Web Audio API
  const playSynthesizedAlarm = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const playBeep = (freq, time, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.4, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      // Play double chime
      const now = ctx.currentTime;
      playBeep(880, now, 0.4);      // A5 chime
      playBeep(1046.5, now + 0.35, 0.6); // C6 chime
      playBeep(1318.5, now + 0.7, 0.8);  // E6 chime
    } catch (e) {
      console.warn("Failed to play synthesized alarm due to audio policy:", e);
    }
  };

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            playSynthesizedAlarm();
            
            if (mode === 'focus') {
              // Complete focus session, notify parent (add 25 mins)
              if (onSessionComplete) {
                onSessionComplete(25);
              }
              // Automatically switch to break mode
              setMode('break');
              return 5 * 60;
            } else {
              // Automatically switch to focus mode
              setMode('focus');
              return 25 * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, mode, onSessionComplete]);

  // Manage manual switching of modes
  const handleModeChange = (newMode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(newMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  // Helper formatting mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 relative flex flex-col items-center justify-between text-center hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
      
      {/* Tab Select Focus vs Break */}
      <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800/80 w-full max-w-[280px] mb-6">
        <button
          onClick={() => handleModeChange('focus')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
            mode === 'focus'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/10'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          Fokus (25m)
        </button>
        <button
          onClick={() => handleModeChange('break')}
          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
            mode === 'break'
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/10'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          Istirahat (5m)
        </button>
      </div>

      {/* Circle Progress Timer */}
      <div className="relative w-48 h-48 flex items-center justify-center mb-6">
        {/* SVG Circle Progress */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="80"
            className="stroke-slate-200 dark:stroke-slate-800/40"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="96"
            cy="96"
            r="80"
            className={`transition-all duration-1000 ${
              mode === 'focus' ? 'stroke-indigo-500' : 'stroke-emerald-500'
            }`}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray="502"
            strokeDashoffset={502 - (timeLeft / totalDuration) * 502}
            strokeLinecap="round"
          />
        </svg>

        {/* Digital Time Overlay */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className="font-display font-extrabold text-4xl text-slate-800 dark:text-slate-100 leading-none">
            {formatTime(timeLeft)}
          </span>
          <span className={`text-xs mt-1.5 font-medium tracking-wide uppercase ${
            mode === 'focus' ? 'text-indigo-650 dark:text-indigo-400' : 'text-emerald-650 dark:text-emerald-400'
          }`}>
            {isActive ? (mode === 'focus' ? 'Belajar...' : 'Istirahat...') : 'Jeda'}
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-4 w-full justify-center">
        <button
          onClick={resetTimer}
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 active:scale-95 transition-all duration-200 cursor-pointer"
          title="Reset"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          onClick={toggleTimer}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-lg active:scale-95 transition-all duration-200 cursor-pointer ${
            mode === 'focus'
              ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-indigo-500/10'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/10'
          }`}
        >
          {isActive ? (
            <>
              <Pause className="w-5 h-5 fill-current" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              Mulai
            </>
          )}
        </button>

        <button
          onClick={playSynthesizedAlarm}
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 active:scale-95 transition-all duration-200 cursor-pointer"
          title="Tes Alarm"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
}
