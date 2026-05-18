import React, { useState } from 'react';
import { Video, Plus, Trash2, Play, ExternalLink } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Seed initial playlist if empty to wow user immediately
const DEFAULT_PLAYLIST = [
  {
    id: 'jfKfPfyJRdk',
    title: 'Lofi Girl - Lofi Hip Hop Radio 📚',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
  },
  {
    id: '5qap5aO4i9A',
    title: 'Lofi Hip Hop Radio - Beats to Study/Relax To 🌌',
    url: 'https://www.youtube.com/watch?v=5qap5aO4i9A'
  },
  {
    id: 'dx4Teh-nv3A',
    title: '2 Hours Ambient Study Music - Rain & Keyboard 🌧️',
    url: 'https://www.youtube.com/watch?v=dx4Teh-nv3A'
  }
];

export default function VideoPlayer() {
  const [playlist, setPlaylist] = useLocalStorage('smart_study_playlist', DEFAULT_PLAYLIST);
  const [currentVideoId, setCurrentVideoId] = useState(playlist.length > 0 ? playlist[0].id : 'jfKfPfyJRdk');
  const [inputUrl, setInputUrl] = useState('');
  const [inputTitle, setInputTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Robust YouTube ID extraction
  const extractYoutubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleAddVideo = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!inputUrl.trim()) {
      setErrorMessage('Silakan masukkan link video YouTube!');
      return;
    }

    const videoId = extractYoutubeId(inputUrl);
    if (!videoId) {
      setErrorMessage('Link YouTube tidak valid! Gunakan format standard watch atau share.');
      return;
    }

    // Check if video already in playlist
    if (playlist.some(video => video.id === videoId)) {
      setErrorMessage('Video ini sudah ada di dalam playlist Anda!');
      return;
    }

    const titleToUse = inputTitle.trim() || `Video Belajar #${playlist.length + 1}`;
    const newVideo = {
      id: videoId,
      title: titleToUse,
      url: inputUrl.trim()
    };

    const updatedPlaylist = [...playlist, newVideo];
    setPlaylist(updatedPlaylist);
    setCurrentVideoId(videoId); // Auto-play the newly added video
    setInputUrl('');
    setInputTitle('');
  };

  const handleDeleteVideo = (id, e) => {
    e.stopPropagation(); // Avoid triggering play video
    const updatedPlaylist = playlist.filter(video => video.id !== id);
    setPlaylist(updatedPlaylist);

    // If current playing video is deleted, switch to another
    if (currentVideoId === id) {
      if (updatedPlaylist.length > 0) {
        setCurrentVideoId(updatedPlaylist[0].id);
      } else {
        setCurrentVideoId('');
      }
    }
  };

  const activeVideo = playlist.find(video => video.id === currentVideoId) || {
    id: currentVideoId,
    title: 'Video Player',
    url: `https://www.youtube.com/watch?v=${currentVideoId}`
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Iframe Player Viewport (Left Side - 7 Cols) */}
      <div className="lg:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Video className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
            <h3 className="font-display font-semibold text-slate-800 dark:text-slate-100 text-lg">
              YouTube Video Player
            </h3>
          </div>
          
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-black aspect-video relative group shadow-2xl">
            {currentVideoId ? (
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${currentVideoId}?autoplay=0&rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-6">
                <Video className="w-16 h-16 mb-2 text-slate-300 dark:text-slate-700" />
                <p className="text-sm font-medium">Belum ada video yang dimuat</p>
                <p className="text-xs text-slate-500 dark:text-slate-600 mt-1">Pilih video dari playlist atau tambahkan video baru.</p>
              </div>
            )}
          </div>
        </div>

        {currentVideoId && (
          <div className="mt-4 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 p-3.5 rounded-xl">
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400">Sedang diputar</span>
              <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate pr-4">{activeVideo.title}</h4>
            </div>
            <a
              href={activeVideo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs shrink-0 flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Buka YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* 2. Playlist Manager & Add Link Form (Right Side - 5 Cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-6">
        
        {/* Form add video */}
        <div className="bg-slate-100/55 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-200 dark:border-slate-900">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Tambah Video Baru
          </h4>
          <form onSubmit={handleAddVideo} className="flex flex-col gap-2.5">
            <input
              type="text"
              placeholder="Tempel link video YouTube..."
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Judul Kustom (Opsional)..."
                value={inputTitle}
                onChange={(e) => setInputTitle(e.target.value)}
                className="flex-1 text-xs px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold p-2.5 rounded-lg active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
                title="Tambahkan Video"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            {errorMessage && (
              <span className="text-[10px] text-rose-500 dark:text-rose-400 font-semibold">{errorMessage}</span>
            )}
          </form>
        </div>

        {/* Playlist Container */}
        <div className="flex-1 flex flex-col min-h-[220px]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Daftar Playlist Favorit ({playlist.length})
          </h4>
          
          <div className="flex-1 overflow-y-auto max-h-[250px] border border-slate-200 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl p-1.5 flex flex-col gap-1.5">
            {playlist.length > 0 ? (
              playlist.map((video) => {
                const isActive = video.id === currentVideoId;
                return (
                  <div
                    key={video.id}
                    onClick={() => setCurrentVideoId(video.id)}
                    className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all duration-200 group/item ${
                      isActive 
                        ? 'bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-300 font-medium'
                        : 'border border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-1.5 rounded-md ${isActive ? 'bg-indigo-500/25 text-indigo-600 dark:text-indigo-400' : 'bg-slate-200 dark:bg-slate-900 text-slate-500 group-hover/item:text-slate-800 dark:group-hover/item:text-slate-300'}`}>
                        <Play className={`w-3.5 h-3.5 ${isActive ? 'fill-current' : ''}`} />
                      </div>
                      <span className="text-xs font-medium truncate pr-2">{video.title}</span>
                    </div>
                    
                    <button
                      onClick={(e) => handleDeleteVideo(video.id, e)}
                      className="p-1 rounded-md text-slate-400 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover/item:opacity-100 transition-all duration-200 shrink-0 cursor-pointer"
                      title="Hapus Video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 p-6 text-center">
                <Video className="w-8 h-8 mb-1.5 text-slate-300 dark:text-slate-800" />
                <span className="text-xs font-medium">Playlist kosong</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Silakan tambahkan beberapa video belajar.</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
