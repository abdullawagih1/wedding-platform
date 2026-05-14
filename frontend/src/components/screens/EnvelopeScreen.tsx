'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';

const C = { primary: '#534AB7', dark: '#3C3489', accent: '#D4537E', gold: '#C9A84C', bg: '#0e0d1a', bgMid: '#1a1830' };
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";

export function EnvelopeScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();
  const [broken, setBroken] = useState(false);
  const [opened, setOpened] = useState(false);

  const tap = () => {
    if (broken) return;
    setBroken(true);
    setTimeout(() => { setOpened(true); setTimeout(() => goTo('tease'), 2200); }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as any }}
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: `linear-gradient(160deg, ${C.bgMid} 0%, ${C.bg} 60%, #1a1227 100%)`,
        padding: '0 28px', textAlign: 'center',
      }}
    >
      {/* Stars */}
      {[...Array(18)].map((_, i) => (
        <motion.div key={i}
          style={{ position: 'absolute', borderRadius: '50%', background: 'white', width: 1 + Math.random() * 2, height: 1 + Math.random() * 2, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
          animate={{ opacity: [0.04, 0.35, 0.04] }}
          transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}

      <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 12 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
        You have received
      </motion.p>

      <motion.h2 style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 300, color: 'white', marginBottom: 8 }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        A sealed invitation
      </motion.h2>

      <motion.p style={{ fontFamily: SANS, fontSize: 14, color: 'rgba(255,255,255,0.35)', marginBottom: 40 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        {broken ? 'Opening…' : 'Tap the seal to open it'}
      </motion.p>

      {/* Envelope */}
      <motion.div
        onClick={tap}
        style={{ position: 'relative', width: 280, height: 185, cursor: broken ? 'default' : 'pointer', userSelect: 'none', perspective: '900px' }}
        animate={!broken ? { y: [0, -10, 0] } : {}}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Shadow */}
        <motion.div style={{ position: 'absolute', bottom: -12, left: '50%', translateX: '-50%', width: 180, height: 16, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', filter: 'blur(10px)' }}
          animate={opened ? { opacity: 0.12, width: 120 } : { opacity: 0.4, width: 180 }}
          transition={{ duration: 0.8 }}
        />

        {/* Body */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden',
          background: 'linear-gradient(145deg, #2a2550, #1e1a40)',
          border: '1px solid rgba(174,169,236,0.18)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <AnimatePresence>
            {opened && (
              <motion.p style={{ fontFamily: SERIF, fontSize: 14, fontStyle: 'italic', color: 'rgba(255,255,255,0.5)', lineHeight: 2, textAlign: 'center' }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                Something beautiful<br />awaits inside…
              </motion.p>
            )}
          </AnimatePresence>

          {/* V-fold lines */}
          <svg width="280" height="185" viewBox="0 0 280 185" style={{ position: 'absolute', inset: 0 }}>
            <path d="M0 185 L140 100 L280 185" fill="none" stroke="rgba(174,169,236,0.1)" strokeWidth="1" />
            <path d="M0 185 L0 60 L140 100" fill="rgba(83,74,183,0.06)" />
            <path d="M280 185 L280 60 L140 100" fill="rgba(83,74,183,0.04)" />
          </svg>
        </div>

        {/* Flap */}
        <motion.div style={{ position: 'absolute', top: 0, left: 0, width: '100%', overflow: 'hidden', transformOrigin: 'top', zIndex: 10, height: 93 }}
          animate={opened ? { rotateX: -175 } : { rotateX: 0 }}
          transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}>
          <svg width="280" height="93" viewBox="0 0 280 93">
            <defs>
              <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3C3489" />
                <stop offset="100%" stopColor="#534AB7" />
              </linearGradient>
            </defs>
            <path d="M0 0 L140 93 L280 0 Z" fill="url(#fg)" stroke="rgba(174,169,236,0.18)" strokeWidth="1" />
          </svg>
        </motion.div>

        {/* Gold wax seal */}
        <AnimatePresence>
          {!broken && (
            <motion.div
              style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 20, transform: 'translate(-50%, -50%)' }}
              exit={{ scale: 0, rotate: 45, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {[1, 2].map(i => (
                <motion.div key={i}
                  style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `1px solid ${C.gold}30` }}
                  animate={{ scale: [1, 1.5 + i * 0.2], opacity: [0.4, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
                />
              ))}
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #e8c96a, #C9A84C 50%, #a07c28)',
                boxShadow: `0 4px 16px ${C.gold}50, inset 0 1px 0 rgba(255,255,255,0.2)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontFamily: SERIF, fontSize: 12, fontWeight: 600, color: '#1a1830', lineHeight: 1.1, textAlign: 'center' }}>
                  A<br />&<br />E
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.p style={{ fontFamily: SANS, fontSize: 11, letterSpacing: 2, color: 'rgba(255,255,255,0.15)', marginTop: 28 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        {broken ? '' : '— tap anywhere on the envelope —'}
      </motion.p>
    </motion.div>
  );
}
