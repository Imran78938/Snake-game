/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SnakeGame } from './components/SnakeGame';
import { MusicProvider, useMusic } from './MusicContext';
import { Play, Pause, SkipBack, SkipForward, Volume2, Activity, Cpu, ShieldCheck } from 'lucide-react';

function AppContent() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const { tracks, currentTrackIndex, isPlaying, progress, currentTime, togglePlay, nextTrack, prevTrack, playTrack } = useMusic();
  
  const currentTrack = tracks[currentTrackIndex];

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="h-20 border-b border-white/10 flex items-center justify-between px-10 glass-panel z-50">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter neon-text-cyan flex items-center gap-2">
            SYNTH<span className="text-white">SNAKE</span>
          </h1>
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">Experimental Neural Interface v.4.2</p>
        </div>
        
        <div className="flex items-center gap-12">
          <div className="text-right">
            <p className="text-[10px] uppercase text-white/40 mb-1 tracking-widest font-mono">Current Score</p>
            <p className="text-3xl font-mono leading-none neon-text-magenta tracking-tight">
              {score.toString().padStart(6, '0')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase text-white/40 mb-1 tracking-widest font-mono">High Score</p>
            <p className="text-3xl font-mono leading-none text-white/80 tracking-tight">
              {highScore.toString().padStart(6, '0')}
            </p>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Neural Playlist */}
        <aside className="w-80 border-r border-white/10 p-6 flex flex-col gap-6 glass-panel">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-bold mb-2">Neural Playlist</h2>
          <div className="flex flex-col gap-3">
            {tracks.map((track, idx) => (
              <button
                key={track.id}
                onClick={() => playTrack(idx)}
                className={`p-3 rounded-xl border transition-all text-left group flex items-center gap-4 ${
                  currentTrackIndex === idx 
                    ? 'border-neon-cyan/30 bg-neon-cyan/5 neon-shadow-cyan' 
                    : 'border-transparent hover:bg-white/5'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${
                  currentTrackIndex === idx ? 'bg-neon-cyan animate-pulse shadow-[0_0_8px_#00f2ff]' : 'border border-white/20'
                }`} />
                <div>
                  <p className={`text-sm font-semibold truncate ${currentTrackIndex === idx ? 'neon-text-cyan' : 'text-white/80'}`}>
                    {track.title}
                  </p>
                  <p className="text-[10px] text-white/40 uppercase tracking-tighter">{track.artist}</p>
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-auto p-5 rounded-2xl border border-white/5 bg-white/5">
             <p className="text-[10px] text-center text-white/30 italic font-mono leading-relaxed uppercase tracking-widest">
                "Game speed scales with BPM of the track"
             </p>
          </div>
        </aside>

        {/* Center: Snake Game Area */}
        <section className="flex-1 flex items-center justify-center relative bg-[#050505]">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none text-[400px] font-black select-none font-display">
            01
          </div>
          
          <div className="relative">
             {/* Decorative tags */}
             <div className="absolute -top-3 -left-3 bg-neon-cyan text-black text-[9px] font-black px-2 py-0.5 rounded tracking-tighter z-10">
                ACTIVE
             </div>
             <div className="absolute -bottom-3 -right-3 bg-black border border-neon-cyan/50 px-4 py-2 rounded-lg text-[10px] font-mono text-neon-cyan z-10 uppercase tracking-widest glass-panel">
                LATENCY: 14ms
             </div>
             
             <div className="p-1 rounded-2xl neon-border-cyan bg-black shadow-[0_0_30px_rgba(0,242,255,0.15)]">
                <SnakeGame 
                  onScoreUpdate={(s) => setScore(s)} 
                  highScore={highScore} 
                  onHighScoreUpdate={(h) => setHighScore(h)} 
                />
             </div>
          </div>
        </section>

        {/* Right Sidebar: Diagnostics */}
        <aside className="w-72 border-l border-white/10 p-6 flex flex-col gap-8 glass-panel">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-bold mb-2">Diagnostics</h2>
          
          <div className="space-y-8">
            <DiagnosticBar icon={<Cpu size={14} />} label="Neural Load" value={42} color="cyan" />
            <DiagnosticBar icon={<Activity size={14} />} label="Sync Rate" value={99.8} color="magenta" />
            <DiagnosticBar icon={<ShieldCheck size={14} />} label="Entropy" value={14} color="cyan" />
          </div>

          <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
             <div className="flex items-center gap-3 text-zinc-500">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
                <span className="text-[10px] font-mono uppercase">Node v20.12.0</span>
             </div>
             <div className="flex items-center gap-3 text-zinc-500">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-magenta animate-pulse" />
                <span className="text-[10px] font-mono uppercase">Kernel v4.2-NEON</span>
             </div>
          </div>
        </aside>
      </main>

      {/* Footer: Music Player Controls */}
      <footer className="h-24 border-t border-white/10 glass-panel flex items-center px-10 gap-12 z-50">
        <div className="flex items-center gap-6">
          <button onClick={prevTrack} className="text-white/40 hover:text-neon-cyan transition-colors">
            <SkipBack fill="currentColor" size={24} />
          </button>
          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full border border-neon-cyan flex items-center justify-center text-neon-cyan bg-neon-cyan/10 hover:bg-neon-cyan/20 transition-all shadow-[0_0_15px_rgba(0,242,255,0.2)]"
          >
            {isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} className="ml-1" />}
          </button>
          <button onClick={nextTrack} className="text-white/40 hover:text-neon-cyan transition-colors">
            <SkipForward fill="currentColor" size={24} />
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-mono text-neon-cyan tabular-nums opacity-60 font-bold">{formatTime(currentTime)}</span>
            <span className="font-medium tracking-tight text-white/90">
              {currentTrack.title} — <span className="text-white/40 uppercase text-[9px] font-bold tracking-widest">{currentTrack.artist}</span>
            </span>
            <span className="font-mono text-white/30 tabular-nums">{formatTime(currentTrack.duration)}</span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full relative overflow-hidden group cursor-pointer">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-neon-cyan rounded-full shadow-[0_0_10px_#00f2ff]" 
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
            />
          </div>
        </div>

        <div className="flex items-center gap-4 w-48">
          <Volume2 size={20} className="text-white/40" />
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-white/40 w-[70%]"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function DiagnosticBar({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: number, color: 'cyan' | 'magenta' }) {
  const colorClass = color === 'cyan' ? 'bg-neon-cyan' : 'bg-neon-magenta';
  const shadowClass = color === 'cyan' ? 'shadow-[0_0_8px_#00f2ff]' : 'shadow-[0_0_8px_#ff00e5]';

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <div className="flex items-center gap-2">
          <span className="text-zinc-500 opacity-60">{icon}</span>
          <span className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">{label}</span>
        </div>
        <span className="text-xs font-mono font-bold text-white/60">{value}%</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={`h-full ${colorClass} ${shadowClass}`} 
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <AppContent />
    </MusicProvider>
  );
}
