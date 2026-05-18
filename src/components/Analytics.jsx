import React, { useState } from 'react';
import { Clock, Calendar, BarChart3, PlusCircle, Check } from 'lucide-react';

export default function Analytics({ analytics = { totalMinutes: 0, studyDates: [] }, onAddManualMinutes }) {
  const [manualMinutes, setManualMinutes] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const totalHours = Math.floor(analytics.totalMinutes / 60);
  const remainingMinutes = analytics.totalMinutes % 60;
  const totalDays = analytics.studyDates.length;

  const averageMinutesPerDay = totalDays > 0
    ? Math.round(analytics.totalMinutes / totalDays)
    : 0;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const minutes = parseInt(manualMinutes, 10);
    if (!minutes || minutes <= 0 || minutes > 480) {
      alert("Masukkan durasi belajar yang valid antara 1 hingga 480 menit!");
      return;
    }

    if (onAddManualMinutes) {
      // Get today's local YYYY-MM-DD
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const todayStr = `${year}-${month}-${day}`;

      onAddManualMinutes(minutes, todayStr);
      setManualMinutes('');
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* Metric 1: Total Study Hours */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Waktu</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-display font-extrabold text-3xl text-slate-850 dark:text-slate-100">
              {totalHours}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mr-1.5">Jam</span>
            <span className="font-display font-extrabold text-3xl text-slate-850 dark:text-slate-100">
              {remainingMinutes}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Menit</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">Dihitung dari Pomodoro + input manual</p>
        </div>

        {/* Metric 2: Total Study Days */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-500" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Hari Belajar</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-display font-extrabold text-3xl text-slate-850 dark:text-slate-100">
              {totalDays}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold font-display">Hari Unik</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">Jumlah hari unik yang tercatat aktif</p>
        </div>

        {/* Metric 3: Average Daily Time */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl group-hover:bg-violet-500/10 transition-all duration-500" />
          <div className="flex items-center gap-3.5 mb-3">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Rata-Rata</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-display font-extrabold text-3xl text-slate-850 dark:text-slate-100">
              {averageMinutesPerDay}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Menit / Hari</span>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">Rasio performa harian Anda</p>
        </div>

      </div>

      {/* Manual Input Session Panel */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <PlusCircle className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          <h3 className="font-display font-semibold text-slate-850 dark:text-slate-200 text-base">
            Catat Waktu Belajar Manual
          </h3>
        </div>

        <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1.5 tracking-wider">
              Berapa menit Anda belajar?
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="480"
                placeholder="Contoh: 45"
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                className="w-full text-xs px-4 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                required
              />

            </div>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white text-xs font-bold px-8 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-1.5 shrink-0"
          >
            Simpan Aktivitas
          </button>
        </form>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          Durasi belajar yang Anda masukkan akan langsung dicatat ke riwayat hari ini.
        </p>

        {successMsg && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium animate-fadeIn">
            <Check className="w-4 h-4 shrink-0" />
            Waktu belajar manual berhasil dicatat!
          </div>
        )}
      </div>

    </div>
  );
}
