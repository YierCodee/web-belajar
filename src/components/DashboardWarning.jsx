import React, { useMemo } from 'react';
import { AlertTriangle, ShieldAlert, Award, Clock } from 'lucide-react';

export default function DashboardWarning({ studyDates = [], totalMinutes = 0 }) {
  const alertState = useMemo(() => {
    const today = new Date();
    
    // Get YYYY-MM-DD local format
    const getLocalDateString = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const todayStr = getLocalDateString(today);
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday);

    const studiedToday = studyDates.includes(todayStr);
    const studiedYesterday = studyDates.includes(yesterdayStr);

    // Find the most recent study date
    let daysSinceLastStudy = Infinity;
    if (studyDates.length > 0) {
      const mostRecentDateStr = studyDates.reduce((max, d) => d > max ? d : max, "");
      const lastStudyDate = new Date(mostRecentDateStr + 'T00:00:00');
      const todayZero = new Date(todayStr + 'T00:00:00');
      
      const diffTime = Math.abs(todayZero - lastStudyDate);
      daysSinceLastStudy = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const currentHour = today.getHours();

    // 1. RED STATE (Bahaya)
    // - No study in the last 2 days (daysSinceLastStudy >= 2) OR studyDates is empty
    if (daysSinceLastStudy >= 2 || studyDates.length === 0) {
      return {
        type: 'danger',
        title: 'Kondisi Bahaya (Krisis Konsistensi)',
        message: 'Bahaya! Anda mulai kehilangan konsistensi. Yuk belajar 25 menit hari ini!',
        color: 'rose',
        icon: ShieldAlert,
        glowClass: 'pulse-glow-rose glass-panel-glow-rose',
        badge: 'Bahaya',
        badgeColor: 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'
      };
    }

    // 2. GREEN STATE (Aman)
    // - Studied today
    if (studiedToday) {
      return {
        type: 'success',
        title: 'Kondisi Aman (Konsisten)',
        message: 'Luar biasa! Target belajar hari ini tercapai. Pertahankan konsistensi Anda! 🚀',
        color: 'emerald',
        icon: Award,
        glowClass: 'glass-panel-glow-emerald border-emerald-500/20 shadow-emerald-500/10',
        badge: 'Aman',
        badgeColor: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      };
    }

    // 3. YELLOW STATE (Peringatan)
    // - Today not studied yet (studiedToday is false)
    // - And it's already afternoon/evening (currentHour >= 15 / 3 PM)
    if (!studiedToday && currentHour >= 15) {
      return {
        type: 'warning',
        title: 'Kondisi Peringatan (Hampir Terlewat)',
        message: 'Jangan biarkan streak Anda putus! Selesaikan setidaknya 1 sesi Pomodoro hari ini.',
        color: 'amber',
        icon: Clock,
        glowClass: 'glass-panel-glow-amber border-amber-500/20 shadow-amber-500/10',
        badge: 'Peringatan',
        badgeColor: 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30'
      };
    }

    // Default neutral state: Not studied today yet, but still early in the day
    return {
      type: 'info',
      title: 'Mulai Hari Belajar Anda',
      message: 'Mulai pagi Anda dengan produktif! Buka materi dan jalankan 1 sesi Pomodoro pertama hari ini.',
      color: 'indigo',
      icon: AlertTriangle,
      glowClass: 'glass-panel-glow-indigo border-indigo-500/20 shadow-indigo-500/10',
      badge: 'Menunggu',
      badgeColor: 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
    };
  }, [studyDates, totalMinutes]);

  const IconComponent = alertState.icon;

  return (
    <div className={`p-5 rounded-2xl border transition-all duration-500 ${alertState.glowClass}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl bg-${alertState.color}-500/10 text-${alertState.color}-600 dark:text-${alertState.color}-400 shrink-0 border border-${alertState.color}-500/20`}>
            <IconComponent className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100">
                {alertState.title}
              </h2>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${alertState.badgeColor}`}>
                {alertState.badge}
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {alertState.message}
            </p>
          </div>
        </div>
        
        {alertState.type === 'danger' && (
          <div className="flex justify-end md:justify-start relative">
            <span className="inline-flex h-3 w-3 rounded-full bg-rose-500 animate-ping absolute"></span>
            <span className="inline-flex h-3 w-3 rounded-full bg-rose-600"></span>
          </div>
        )}
      </div>
    </div>
  );
}
