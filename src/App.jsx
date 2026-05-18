import React, { useEffect } from 'react';
import { BookOpen, RefreshCw, Trash2, Heart, GraduationCap, Sun, Moon } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import DashboardWarning from './components/DashboardWarning';
import Streak from './components/Streak';
import Pomodoro from './components/Pomodoro';
import VideoPlayer from './components/VideoPlayer';
import Analytics from './components/Analytics';

export default function App() {
  // 1. LocalStorage States
  const [streak, setStreak] = useLocalStorage('smart_study_streak', { count: 0, lastStudyDate: '' });
  const [analytics, setAnalytics] = useLocalStorage('smart_study_analytics', { totalMinutes: 0, studyDates: [] });
  const [theme, setTheme] = useLocalStorage('smart_study_theme', 'dark');

  // 2. Theme synchronization
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // 3. Date helper calculations
  const getLocalDateString = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getYesterdayStr = () => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return getLocalDateString(y);
  };

  // 4. Streak reset check on mount
  useEffect(() => {
    const today = new Date();
    const todayStr = getLocalDateString(today);
    
    if (streak.lastStudyDate) {
      const lastStudy = new Date(streak.lastStudyDate + 'T00:00:00');
      const todayZero = new Date(todayStr + 'T00:00:00');
      const diffTime = Math.abs(todayZero - lastStudy);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Reset streak count to 0 if they missed yesterday and today is new
      if (diffDays > 1) {
        setStreak(prev => ({
          ...prev,
          count: 0
        }));
      }
    }
  }, []);

  // 5. Action dispatcher when a study session is logged (Pomodoro or Manual)
  const addStudySession = (minutes, dateStr) => {
    // A. Update Analytics
    setAnalytics((prev) => {
      const updatedMinutes = prev.totalMinutes + minutes;
      const updatedDates = prev.studyDates.includes(dateStr)
        ? prev.studyDates
        : [...prev.studyDates, dateStr];
      return {
        totalMinutes: updatedMinutes,
        studyDates: updatedDates
      };
    });

    // B. Update Streak
    const yesterdayStr = getYesterdayStr();
    setStreak((prev) => {
      let newCount = prev.count;

      if (prev.lastStudyDate === dateStr) {
        // Already recorded a session today, streak is preserved (count stays the same)
        return prev;
      } else if (prev.lastStudyDate === yesterdayStr) {
        // Studied yesterday, increment streak
        newCount = prev.count + 1;
      } else {
        // Brand new or streak was broken/expired, start fresh at 1
        newCount = 1;
      }

      return {
        count: newCount,
        lastStudyDate: dateStr
      };
    });
  };

  // 6. Complete Focus Pomodoro (adds 25 mins)
  const handlePomodoroComplete = (minutes) => {
    const todayStr = getLocalDateString(new Date());
    addStudySession(minutes, todayStr);
  };

  // 7. Complete manual session
  const handleManualMinutesAdd = (minutes, dateStr) => {
    addStudySession(minutes, dateStr);
  };

  // 8. Reset all app data utility
  const handleResetAllData = () => {
    if (window.confirm("Apakah Anda yakin ingin menghapus semua data belajar Anda? Tindakan ini tidak bisa dibatalkan.")) {
      window.localStorage.removeItem('smart_study_streak');
      window.localStorage.removeItem('smart_study_analytics');
      window.localStorage.removeItem('smart_study_playlist');
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen pb-12 flex flex-col justify-between transition-colors duration-300">
      <div>
        
        {/* Navigation Bar */}
        <header className="border-b border-slate-200 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-350">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-lg text-slate-800 dark:text-slate-100 leading-tight">
                  Smart Study
                </h1>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Sistem Belajar Mandiri
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold px-2.5 py-1 rounded-full hidden sm:inline-block">
                Mode Offline / Lokal
              </span>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 active:scale-95 transition-all cursor-pointer"
                title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={handleResetAllData}
                className="text-xs flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:border-rose-500/30 transition-all font-medium cursor-pointer"
                title="Reset Semua Data"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Data
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Grid Container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex flex-col gap-6">
          
          {/* Row 1: Early Warning Alerts */}
          <section aria-label="Notifikasi Peringatan">
            <DashboardWarning 
              studyDates={analytics.studyDates} 
              totalMinutes={analytics.totalMinutes} 
            />
          </section>

          {/* Row 2: Grid Layout (Main Features) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Columns (Col-span-8 on desktop) */}
            <div className="lg:col-span-8 flex flex-col gap-6 w-full">
              
              {/* Feature A: YouTube Video Player & Playlist */}
              <section aria-label="Pemutar Video YouTube">
                <VideoPlayer />
              </section>

              {/* Feature B: Analytics & Manual Log */}
              <section aria-label="Analitik Produktivitas Belajar">
                <Analytics 
                  analytics={analytics} 
                  onAddManualMinutes={handleManualMinutesAdd} 
                />
              </section>

            </div>

            {/* Right Columns (Col-span-4 on desktop) */}
            <div className="lg:col-span-4 flex flex-col gap-6 w-full">
              
              {/* Feature C: Pomodoro Timer widget */}
              <section aria-label="Pomodoro Timer">
                <Pomodoro onSessionComplete={handlePomodoroComplete} />
              </section>

              {/* Feature D: Streak tracker */}
              <section aria-label="Pelacak Streak Harian">
                <Streak streak={streak} />
              </section>

              {/* Tips Section */}
              <section aria-label="Tips Belajar Efektif" className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs flex flex-col gap-2.5">
                <h4 className="font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                  Tips Belajar Efektif
                </h4>
                <p>
                  1. <strong>Gunakan Teknik Pomodoro:</strong> Tetap fokus selama 25 menit penuh, lalu istirahatlah selama 5 menit untuk menyegarkan pikiran Anda.
                </p>
                <p>
                  2. <strong>Jaga Konsistensi Streak:</strong> Lakukan setidaknya 1 sesi belajar setiap hari agar kebiasaan produktif Anda terus terbentuk dan tidak putus.
                </p>
                <p>
                  3. <strong>Sediakan Playlist Fokus:</strong> Simpan playlist lofi favorit Anda agar bisa dimainkan langsung secara berdampingan saat waktu fokus berjalan.
                </p>
              </section>

            </div>

          </div>

        </main>

      </div>

      {/* Premium Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 w-full">
        <div className="border-t border-slate-200 dark:border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
          <p>© 2026 Smart Study Dashboard. Dibuat untuk produktivitas mandiri Anda.</p>
          <p className="flex items-center gap-1">
            Dibuat dengan <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> tanpa database server. Data Anda 100% aman di browser Anda.
          </p>
        </div>
      </footer>

    </div>
  );
}
