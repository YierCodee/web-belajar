import React, { useMemo } from 'react';
import { Flame, Calendar, Award } from 'lucide-react';

export default function Streak({ streak = { count: 0, lastStudyDate: '' } }) {
  const getMotivationalMessage = (count) => {
    if (count === 0) return "Belum ada aktivitas belajar. Yuk buat 1 sesi Pomodoro hari ini!";
    if (count === 1) return "Langkah pertama! Terus pertahankan ritme belajar esok hari.";
    if (count < 3) return "Bagus! Anda sedang membangun momentum belajar yang solid.";
    if (count < 7) return "Luar biasa! 1 Minggu konsisten hampir tercapai. Pertahankan! 🔥";
    return "Sangat mengagumkan! Anda adalah teladan konsistensi belajar sejati! 👑";
  };

  const formattedLastDate = useMemo(() => {
    if (!streak.lastStudyDate) return 'Belum pernah belajar';
    try {
      const date = new Date(streak.lastStudyDate + 'T00:00:00');
      return date.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return streak.lastStudyDate;
    }
  }, [streak.lastStudyDate]);

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
      {/* Background glow behind fire */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-all duration-500" />
      
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-slate-800 dark:text-slate-200 text-lg flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          Streak Belajar
        </h3>
        {streak.count > 0 && (
          <span className="text-xs bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-medium animate-pulse">
            Aktif
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className={`p-4 rounded-2xl shrink-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-105 ${
          streak.count > 0 
            ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-orange-500 border border-orange-500/30 shadow-[0_0_20px_rgba(249,115,22,0.15)] animate-pulse'
            : 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700'
        }`}>
          <Flame className={`w-10 h-10 ${streak.count > 0 ? 'fill-orange-500' : ''}`} />
        </div>
        
        <div>
          <div className="flex items-baseline gap-1">
            <span className="font-display font-extrabold text-4xl text-slate-800 dark:text-slate-100 leading-none">
              {streak.count}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium font-display">
              Hari Streak
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            Terakhir: <span className="text-slate-700 dark:text-slate-300 font-medium">{formattedLastDate}</span>
          </p>
        </div>
      </div>

      {/* Motivation Progress bar / description */}
      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
          "{getMotivationalMessage(streak.count)}"
        </p>
      </div>
    </div>
  );
}
