import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Play, Trophy as TrophyIcon } from 'lucide-react';
import { Point, Direction } from '../types';

const GRID_SIZE = 20;
const CELL_COUNT = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

export function SnakeGame({ 
  onScoreUpdate, 
  highScore, 
  onHighScoreUpdate 
}: { 
  onScoreUpdate: (s: number) => void;
  highScore: number;
  onHighScoreUpdate: (h: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  useEffect(() => {
    onScoreUpdate(score);
    if (score > highScore) {
      onHighScoreUpdate(score);
    }
  }, [score, highScore, onScoreUpdate, onHighScoreUpdate]);

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Wall collision
      if (
        newHead.x < 0 || newHead.x >= CELL_COUNT ||
        newHead.y < 0 || newHead.y >= CELL_COUNT ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setSpeed(s => Math.max(50, s - SPEED_INCREMENT));
        spawnFood();
        return newSnake;
      }

      newSnake.pop();
      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused]);

  const spawnFood = () => {
    const newFood = {
      x: Math.floor(Math.random() * CELL_COUNT),
      y: Math.floor(Math.random() * CELL_COUNT)
    };
    setFood(newFood);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
      case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
      case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
      case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      case 'w': if (direction !== 'DOWN') setDirection('UP'); break;
      case 's': if (direction !== 'UP') setDirection('DOWN'); break;
      case 'a': if (direction !== 'RIGHT') setDirection('LEFT'); break;
      case 'd': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      case ' ': setIsPaused(p => !p); break;
    }
  }, [direction]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [moveSnake, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CELL_COUNT; i++) {
        ctx.beginPath(); ctx.moveTo(i * GRID_SIZE, 0); ctx.lineTo(i * GRID_SIZE, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * GRID_SIZE); ctx.lineTo(canvas.width, i * GRID_SIZE); ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = '#00f2ff';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f2ff';
      
      const padding = 2;
      ctx.beginPath();
      ctx.roundRect(
        segment.x * GRID_SIZE + padding, 
        segment.y * GRID_SIZE + padding, 
        GRID_SIZE - padding * 2, 
        GRID_SIZE - padding * 2, 
        2
      );
      ctx.fill();
    });

    // Draw food
    ctx.fillStyle = '#ff00e5';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00e5';
    ctx.beginPath();
    ctx.arc(
      food.x * GRID_SIZE + GRID_SIZE / 2, 
      food.y * GRID_SIZE + GRID_SIZE / 2, 
      GRID_SIZE / 3, 
      0, 
      Math.PI * 2
    );
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    setIsGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setIsPaused(false);
    spawnFood();
  };

  return (
    <div className="flex flex-col items-center">
      {/* Game Board Container */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative bg-black rounded-xl overflow-hidden border border-white/10 neon-border-cyan p-1">
          <canvas 
            ref={canvasRef} 
            width={CELL_COUNT * GRID_SIZE} 
            height={CELL_COUNT * GRID_SIZE}
            className="block"
          />

          {/* Overlays */}
          <AnimatePresence>
            {isPaused && !isGameOver && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <h2 className="text-4xl font-display font-black text-white italic uppercase tracking-tighter">Paused</h2>
                    <p className="text-zinc-400 text-sm font-medium">PRESS SPACE TO RESUME</p>
                  </div>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="group relative px-8 py-3 bg-white text-black font-bold uppercase rounded-lg overflow-hidden transition-all hover:scale-105 active:scale-95"
                  >
                    <div className="absolute inset-0 bg-neon-cyan opacity-0 group-hover:opacity-20 transition-opacity"></div>
                    <span className="relative flex items-center gap-2">
                      <Play fill="black" size={20} />
                      Play Now
                    </span>
                  </button>
                </motion.div>
              </motion.div>
            )}

            {isGameOver && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
              >
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="text-5xl font-display font-black text-neon-magenta uppercase tracking-tighter italic scale-110 drop-shadow-[0_0_15px_rgba(255,0,229,0.6)]">
                      System Failure
                    </h2>
                    <p className="text-zinc-500 font-mono text-xs uppercase tracking-[0.3em]">Game Over</p>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                    <p className="text-zinc-400 text-sm mb-1">Final Score</p>
                    <p className="text-6xl font-display font-bold text-white">{score}</p>
                  </div>

                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-3 px-10 py-4 bg-neon-magenta text-white font-black uppercase rounded-xl shadow-[0_0_20px_rgba(255,0,229,0.4)] hover:shadow-[0_0_35px_rgba(255,0,229,0.6)] transition-all hover:scale-105 active:scale-95"
                  >
                    <RefreshCw size={24} />
                    Reboot
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls Hint */}
      <div className="flex gap-4">
        {[
          { label: 'MOVE', keys: '↑ ↓ ← →' },
          { label: 'PAUSE', keys: 'SPACE' },
          { label: 'WASD', keys: 'W A S D' }
        ].map(hint => (
          <div key={hint.label} className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-center">
            <p className="text-[9px] text-zinc-500 font-bold mb-1 uppercase tracking-widest">{hint.label}</p>
            <p className="text-xs font-mono font-bold text-white/80">{hint.keys}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
