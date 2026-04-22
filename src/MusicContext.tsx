import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Track } from './types';

const INITIAL_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Neon Pulsar',
    artist: 'AI Composer Alpha',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 372,
    cover: 'https://picsum.photos/seed/cyber1/400/400'
  },
  {
    id: '2',
    title: 'Midnight Syntax',
    artist: 'SynthGen 4',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 425,
    cover: 'https://picsum.photos/seed/neon2/400/400'
  },
  {
    id: '3',
    title: 'Vapor Drift',
    artist: 'BitStream AI',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 512,
    cover: 'https://picsum.photos/seed/glitch3/400/400'
  }
];

interface MusicContextType {
  tracks: Track[];
  currentTrackIndex: number;
  isPlaying: boolean;
  progress: number;
  currentTime: number;
  playTrack: (index: number) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [tracks] = useState<Track[]>(INITIAL_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
        audioRef.current = new Audio(tracks[currentTrackIndex].url);
        audioRef.current.ontimeupdate = () => setCurrentTime(audioRef.current?.currentTime || 0);
        audioRef.current.onended = () => nextTrack();
    } else {
        audioRef.current.src = tracks[currentTrackIndex].url;
    }
  }, [currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
        if (isPlaying) {
            audioRef.current.play().catch(e => console.log("Playback error", e));
        } else {
            audioRef.current.pause();
        }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const playTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };
  const nextTrack = () => setCurrentTrackIndex(prev => (prev + 1) % tracks.length);
  const prevTrack = () => setCurrentTrackIndex(prev => (prev - 1 + tracks.length) % tracks.length);

  const progress = audioRef.current ? (currentTime / audioRef.current.duration) * 100 : 0;

  return (
    <MusicContext.Provider value={{ 
        tracks, 
        currentTrackIndex, 
        isPlaying, 
        progress, 
        currentTime,
        playTrack, 
        togglePlay, 
        nextTrack, 
        prevTrack 
    }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within a MusicProvider');
  return context;
}
