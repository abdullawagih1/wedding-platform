'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';

const C = { primary: '#534AB7', dark: '#3C3489', accent: '#D4537E', gold: '#C9A84C', bg: '#0e0d1a', bgMid: '#1a1830' };
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";

// ─── MAZE ─────────────────────────────────────────────────
// 1 = wall, 0 = path
const MAZE: number[][] = [
  [1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,1],
  [1,0,1,0,1,0,1,0,1],
  [1,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,1],
  [1,1,1,0,1,0,1,1,1],
  [1,0,0,0,1,0,0,0,1],
  [1,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,1],
  [1,0,1,0,1,0,1,1,1],
  [1,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1],
];

const ROWS   = MAZE.length;      // 13
const COLS   = MAZE[0].length;   // 9
const CELL   = 36;               // px
const START  = { r: 1, c: 1 };
const END    = { r: 11, c: 7 };

function canMove(r: number, c: number) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS && MAZE[r][c] === 0;
}

type Dir = 'up' | 'down' | 'left' | 'right';

// ─── COMPONENT ────────────────────────────────────────────
export function MazeScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();
  const [pos, setPos]     = useState(START);
  const [won, setWon]     = useState(false);
  const [moves, setMoves] = useState(0);
  const [trail, setTrail] = useState<Array<{ r: number; c: number }>>([START]);
  const posRef = useRef(pos);
  posRef.current = pos;

  const mazeW = COLS * CELL;
  const mazeH = ROWS * CELL;

  const move = useCallback((dir: Dir) => {
    if (won) return;
    const { r, c } = posRef.current;
    const next =
      dir === 'up'    ? { r: r - 1, c } :
      dir === 'down'  ? { r: r + 1, c } :
      dir === 'left'  ? { r, c: c - 1 } :
                        { r, c: c + 1 };

    if (!canMove(next.r, next.c)) return;

    setPos(next);
    setMoves(m => m + 1);
    setTrail(t => [...t.slice(-25), next]);

    if (next.r === END.r && next.c === END.c) {
      setWon(true);
      setTimeout(() => goTo('ai'), 3000);
    }
  }, [won]);

  // Keyboard
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp')    { e.preventDefault(); move('up');    }
      if (e.key === 'ArrowDown')  { e.preventDefault(); move('down');  }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); move('left');  }
      if (e.key === 'ArrowRight') { e.preventDefault(); move('right'); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [move]);

  // Player pixel position (top-left of cell)
  const playerX = pos.c * CELL;
  const playerY = pos.r * CELL;

  // End pixel center
  const endCX = END.c * CELL + CELL / 2;
  const endCY = END.r * CELL + CELL / 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as any }}
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: `linear-gradient(160deg, ${C.bg} 0%, ${C.bgMid} 100%)`,
        userSelect: 'none',
      }}
    >
      {/* Stars */}
      {[...Array(10)].map((_, i) => (
        <motion.div key={i} style={{ position: 'absolute', borderRadius: '50%', background: 'white', width: 1 + Math.random() * 2, height: 1 + Math.random() * 2, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, pointerEvents: 'none' }}
          animate={{ opacity: [0.04, 0.3, 0.04] }} transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }} />
      ))}

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 10, position: 'relative', zIndex: 1 }}>
        <motion.p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', marginBottom: 5 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          One more thing
        </motion.p>
        <motion.h2 style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 300, color: 'white', marginBottom: 3 }}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Guide the groom to his bride
        </motion.h2>
        <motion.p style={{ fontFamily: SANS, fontSize: 11, color: 'rgba(255,255,255,0.25)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          {moves} moves
        </motion.p>
      </div>

      {/* Avatars row */}
      <motion.div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, position: 'relative', zIndex: 1 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
        <AvatarLabel emoji="🤵" label="Abdullah" color={C.primary} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {[...Array(5)].map((_, i) => (
            <motion.div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: C.accent }}
              animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.15 }} />
          ))}
        </div>
        <AvatarLabel emoji="👰" label="Esraa" color={C.accent} />
      </motion.div>

      {/* Maze container */}
      <motion.div
        style={{ position: 'relative', width: mazeW, height: mazeH, zIndex: 1, flexShrink: 0 }}
        initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 120 }}
      >
        {/* SVG — walls + trail + bride marker */}
        <svg width={mazeW} height={mazeH} style={{ position: 'absolute', inset: 0, display: 'block' }}>
          {/* Wall & path cells */}
          {MAZE.map((row, r) =>
            row.map((cell, c) => (
              <rect key={`${r}-${c}`}
                x={c * CELL} y={r * CELL} width={CELL} height={CELL}
                fill={cell === 1 ? 'rgba(83,74,183,0.38)' : 'rgba(255,255,255,0.02)'}
                stroke={cell === 1 ? 'rgba(83,74,183,0.2)' : 'rgba(255,255,255,0.04)'}
                strokeWidth={0.5}
              />
            ))
          )}

          {/* Trail dots */}
          {trail.map((t, i) => (
            <circle key={i}
              cx={t.c * CELL + CELL / 2}
              cy={t.r * CELL + CELL / 2}
              r={2.5}
              fill={C.primary}
              opacity={(i / trail.length) * 0.45}
            />
          ))}

          {/* Bride end marker glow */}
          <motion.circle
            cx={endCX} cy={endCY} r={CELL / 2 - 2}
            fill="rgba(212,83,126,0.18)"
            animate={{ r: [CELL/2-4, CELL/2-1, CELL/2-4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>

        {/* ── BRIDE avatar (absolute, outside SVG) ── */}
        <div style={{
          position: 'absolute',
          left: END.c * CELL,
          top: END.r * CELL,
          width: CELL, height: CELL,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: CELL - 4, height: CELL - 4, borderRadius: '50%', background: 'rgba(212,83,126,0.2)', border: `1.5px solid ${C.accent}70`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: CELL * 0.55 }}
          >
            👰
          </motion.div>
        </div>

        {/* ── GROOM avatar (animated absolute div) ── */}
        <motion.div
          animate={{ left: playerX, top: playerY }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          style={{
            position: 'absolute',
            width: CELL, height: CELL,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {/* Glow ring */}
          <motion.div
            style={{ position: 'absolute', inset: 2, borderRadius: '50%', background: `${C.primary}30`, border: `1.5px solid ${C.primary}80` }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Avatar circle */}
          <div style={{
            position: 'relative', zIndex: 1,
            width: CELL - 6, height: CELL - 6, borderRadius: '50%',
            background: `linear-gradient(135deg, ${C.primary}, ${C.dark})`,
            border: `2px solid rgba(255,255,255,0.25)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: CELL * 0.52,
            boxShadow: `0 4px 14px ${C.primary}60`,
          }}>
            🤵
          </div>
        </motion.div>

        {/* Win overlay */}
        <AnimatePresence>
          {won && (
            <motion.div
              style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'rgba(10,9,25,0.9)', backdropFilter: 'blur(8px)', zIndex: 20 }}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 160 }}
            >
              <motion.div style={{ fontSize: 48, marginBottom: 10 }}
                animate={{ rotate: [-6, 6, -6], scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}>
                💍
              </motion.div>
              <p style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 300, fontStyle: 'italic', color: 'white', textAlign: 'center', padding: '0 20px', marginBottom: 4 }}>
                They found each other
              </p>
              <p style={{ fontFamily: SANS, fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: 2 }}>
                Just like in real life…
              </p>
              {/* Confetti */}
              {[...Array(12)].map((_, i) => (
                <motion.div key={i}
                  style={{ position: 'absolute', width: 6, height: 6, borderRadius: 1, background: [C.primary,C.accent,C.gold,'#7ed56f'][i%4], left: `${15+Math.random()*70}%`, top: '40%' }}
                  animate={{ y: -130, opacity: 0, rotate: 360*(Math.random()>0.5?1:-1), x: (Math.random()-0.5)*70 }}
                  transition={{ duration: 1+Math.random()*0.5, ease: 'easeOut', delay: Math.random()*0.3 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* D-Pad */}
      <motion.div style={{ marginTop: 14, position: 'relative', zIndex: 1 }}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <DPad onMove={move} disabled={won} />
      </motion.div>

      {/* Skip */}
      <motion.button onClick={() => goTo('ai')}
        style={{ fontFamily: SANS, fontSize: 11, color: 'rgba(255,255,255,0.18)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 10, letterSpacing: 1, padding: '4px 12px' }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        whileHover={{ color: 'rgba(255,255,255,0.5)' }}>
        skip →
      </motion.button>
    </motion.div>
  );
}

// ─── AVATAR LABEL ─────────────────────────────────────────
function AvatarLabel({ emoji, label, color }: { emoji: string; label: string; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${color}22`, border: `1.5px solid ${color}60`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
        {emoji}
      </div>
      <span style={{ fontFamily: SANS, fontSize: 8, letterSpacing: 1, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase' }}>{label}</span>
    </div>
  );
}

// ─── D-PAD ────────────────────────────────────────────────
function DPad({ onMove, disabled }: { onMove: (d: Dir) => void; disabled: boolean }) {
  const Btn = ({ dir, rotate }: { dir: Dir; rotate: string }) => (
    <motion.button
      onPointerDown={(e) => { e.preventDefault(); onMove(dir); }}
      disabled={disabled}
      style={{
        width: 52, height: 52, borderRadius: 14,
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: disabled ? 'default' : 'pointer',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
        outline: 'none',
      }}
      whileTap={{ scale: 0.86, background: `rgba(83,74,183,0.45)`, borderColor: `rgba(83,74,183,0.6)` }}
      whileHover={!disabled ? { background: 'rgba(83,74,183,0.2)', borderColor: 'rgba(83,74,183,0.4)' } : {}}
    >
      <span style={{ fontSize: 16, color: 'rgba(255,255,255,0.7)', transform: `rotate(${rotate})`, display: 'block', lineHeight: 1 }}>▲</span>
    </motion.button>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '52px 52px 52px', gridTemplateRows: '52px 52px 52px', gap: 6 }}>
      <div />
      <Btn dir="up"    rotate="0deg"    />
      <div />
      <Btn dir="left"  rotate="-90deg"  />
      <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }} />
      <Btn dir="right" rotate="90deg"   />
      <div />
      <Btn dir="down"  rotate="180deg"  />
      <div />
    </div>
  );
}