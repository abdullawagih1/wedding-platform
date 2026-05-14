'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useInviteStore } from '../../store/inviteStore';

const PV = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -24 } };
const PT = { duration: 0.65, ease: [0.22, 1, 0.36, 1] as any };

const C = {
  primary: '#534AB7', dark: '#3C3489', light: '#EEEDFE',
  accent: '#D4537E', gold: '#C9A84C',
  ink: '#1a1830', muted: '#5a5675',
  bg: '#0e0d1a', bgMid: '#1a1830', surface: '#faf9ff',
};
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";

const full: React.CSSProperties   = { position: 'absolute', inset: 0, overflow: 'hidden' };
const col: React.CSSProperties    = { display: 'flex', flexDirection: 'column' };
const center: React.CSSProperties = { alignItems: 'center', justifyContent: 'center' };

function Divider() {
  return (
    <motion.div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 180, margin: '12px 0 24px' }}
      initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.5, duration: 0.6 }}>
      <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, transparent, ${C.primary}30)` }} />
      <span style={{ color: C.accent, fontSize: 9 }}>✦</span>
      <div style={{ flex: 1, height: 1, background: `linear-gradient(270deg, transparent, ${C.primary}30)` }} />
    </motion.div>
  );
}

function Btn({ label, onClick, delay = 0.7 }: { label: string; onClick: () => void; delay?: number }) {
  return (
    <motion.button onClick={onClick}
      style={{ fontFamily: SANS, fontSize: 13, fontWeight: 500, color: 'white', cursor: 'pointer', background: `linear-gradient(135deg, ${C.primary}, ${C.dark})`, border: 'none', borderRadius: 99, padding: '14px 32px', boxShadow: `0 8px 32px ${C.primary}45`, display: 'inline-flex', alignItems: 'center', gap: 8 }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      whileHover={{ y: -2, boxShadow: `0 14px 40px ${C.primary}55` }}
      whileTap={{ scale: 0.97 }}>
      {label}
    </motion.button>
  );
}

// ─── LOADING ──────────────────────────────────────────────
export function LoadingScreen({ token }: { token: string }) {
  const { goTo, payload, isLoading } = useInviteStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setProgress(p => Math.min(p + Math.random() * 12, 90)), 220);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (!isLoading && payload) {
      setProgress(100);
      setTimeout(() => goTo('hook'), 1200);
    }
  }, [isLoading, payload]);

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ ...full, ...col, ...center, background: C.bg }}>
      {[...Array(6)].map((_, i) => (
        <motion.div key={i} style={{ position: 'absolute', width: 3, height: 3, borderRadius: '50%', background: C.primary, left: `${15 + i * 14}%`, bottom: '28%' }}
          animate={{ y: [0, -130], opacity: [0.6, 0], scale: [1, 0] }}
          transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.25, ease: 'easeOut' }} />
      ))}
      <div style={{ position: 'relative', width: 96, height: 96, marginBottom: 32 }}>
        <motion.div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `1px solid ${C.primary}25` }}
          animate={{ scale: [1, 1.7], opacity: [0.5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }} />
        <motion.div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `conic-gradient(from 0deg, transparent 70%, ${C.primary} 100%)` }}
          animate={{ rotate: 360 }} transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }} />
        <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 300, color: 'rgba(255,255,255,0.75)', letterSpacing: 3 }}>A&E</span>
        </div>
      </div>
      <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 24 }}
        animate={{ opacity: [0.28, 0.7, 0.28] }} transition={{ duration: 2, repeat: Infinity }}>
        Preparing your invitation
      </motion.p>
      <div style={{ width: 160, height: 2, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
        <motion.div style={{ height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${C.primary}, ${C.accent})` }}
          animate={{ width: `${progress}%` }} transition={{ duration: 0.3, ease: 'easeOut' }} />
      </div>
    </motion.div>
  );
}

// ─── HOOK ─────────────────────────────────────────────────
// 5.5s — enough to read + feel the quote
export function HookScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();
  useEffect(() => { setTimeout(() => goTo('welcome'), 5500); }, []);

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ ...full, ...col, ...center, padding: '0 32px', textAlign: 'center', background: `linear-gradient(160deg, ${C.bg} 0%, ${C.bgMid} 50%, ${C.bg} 100%)` }}>
      {[...Array(14)].map((_, i) => (
        <motion.div key={i} style={{ position: 'absolute', borderRadius: '50%', background: 'white', width: 1 + Math.random() * 2, height: 1 + Math.random() * 2, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
          animate={{ opacity: [0.04, 0.35, 0.04] }} transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }} />
      ))}

      <motion.div style={{ fontSize: 58, marginBottom: 36 }}
        animate={{ y: [0, -10, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        💌
      </motion.div>

      <motion.p style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 300, fontStyle: 'italic', color: 'white', lineHeight: 1.55, marginBottom: 0, maxWidth: 300 }}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1.0 }}>
        "This wasn't sent
      </motion.p>
      <motion.p style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 300, fontStyle: 'italic', color: 'white', lineHeight: 1.55, marginBottom: 24, maxWidth: 300 }}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.0 }}>
        to everyone…"
      </motion.p>

      <motion.div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 180, margin: '0 auto 20px' }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>
        <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15))' }} />
        <span style={{ color: C.accent, fontSize: 9 }}>✦</span>
        <div style={{ flex: 1, height: 1, background: 'linear-gradient(270deg, transparent, rgba(255,255,255,0.15))' }} />
      </motion.div>

      <motion.p style={{ fontFamily: SANS, fontSize: 14, color: 'rgba(255,255,255,0.32)', lineHeight: 1.7, maxWidth: 260 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8, duration: 0.8 }}>
        Some stories find their way to exactly the right people.
      </motion.p>
    </motion.div>
  );
}

// ─── WELCOME ──────────────────────────────────────────────
export function WelcomeScreen({ token }: { token: string }) {
  const { goTo, payload } = useInviteStore();
  const firstName = payload?.guest.name.split(' ')[0] ?? '';

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ ...full, ...col, ...center, padding: '0 32px', textAlign: 'center', background: `linear-gradient(180deg, ${C.surface} 0%, ${C.light} 100%)` }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, borderRadius: '50%', background: `${C.primary}07`, transform: 'translate(33%,-33%)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: 200, height: 200, borderRadius: '50%', background: `${C.accent}07`, transform: 'translate(-33%,33%)' }} />

      <motion.div style={{ fontSize: 60, marginBottom: 28, position: 'relative', zIndex: 1 }}
        animate={{ y: [0, -10, 0], rotate: [-5, 5, -5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
        💌
      </motion.div>

      <div style={{ ...col, ...center, position: 'relative', zIndex: 1 }}>
        <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: C.primary, marginBottom: 14, fontWeight: 500 }}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          For you, specifically
        </motion.p>
        <motion.h1 style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 300, color: C.ink, lineHeight: 1.3, marginBottom: 4, maxWidth: 310 }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          {firstName
            ? <>{firstName}…<br /><em style={{ color: C.primary }}>this was made just for you</em></>
            : <>You've received<br /><em style={{ color: C.primary }}>something rare</em></>}
        </motion.h1>
        <Divider />
        <motion.p style={{ fontFamily: SANS, fontSize: 15, color: C.muted, lineHeight: 1.75, marginBottom: 36, maxWidth: 260 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          A once-in-a-lifetime invitation — crafted with love, just for you.
        </motion.p>
        <Btn label="Open your invitation →" onClick={() => goTo('envelope')} />
      </div>
    </motion.div>
  );
}

// ─── TEASE ────────────────────────────────────────────────
// 3.5s — build suspense
export function TeaseScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();
  useEffect(() => { setTimeout(() => goTo('game'), 3500); }, []);

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ ...full, ...col, ...center, padding: '0 32px', textAlign: 'center', background: `linear-gradient(160deg, ${C.bgMid}, ${C.bg})` }}>
      <motion.div style={{ fontSize: 58, marginBottom: 28 }}
        animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 2.5, repeat: Infinity }}>
        ✉️
      </motion.div>
      <motion.h2 style={{ fontFamily: SERIF, fontSize: 32, fontWeight: 300, color: 'white', marginBottom: 16 }}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        "Not so fast…"
      </motion.h2>
      <motion.p style={{ fontFamily: SANS, fontSize: 15, color: 'rgba(255,255,255,0.45)', lineHeight: 1.75, maxWidth: 260 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
        Before I open this, I need to know one thing about you.
      </motion.p>
    </motion.div>
  );
}

// ─── REVEAL ───────────────────────────────────────────────
export function RevealScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ ...full, ...col, ...center, padding: '0 32px', textAlign: 'center', background: `linear-gradient(180deg, ${C.surface}, ${C.light})` }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 280, height: 280, borderRadius: '50%', background: `${C.primary}06`, transform: 'translate(33%,-33%)' }} />

      <motion.div style={{ fontSize: 60, marginBottom: 28 }}
        initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 14 }}>
        💌
      </motion.div>

      <div style={{ ...col, ...center, position: 'relative', zIndex: 1 }}>
        <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: C.primary, marginBottom: 14, fontWeight: 500 }}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          The moment is yours
        </motion.p>
        <motion.h1 style={{ fontFamily: SERIF, fontSize: 36, fontWeight: 300, color: C.ink, lineHeight: 1.3, marginBottom: 4, maxWidth: 300 }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          The invitation<br />
          <em style={{ color: C.primary }}>is ready for you</em>
        </motion.h1>
        <Divider />
        <motion.p style={{ fontFamily: SANS, fontSize: 15, color: C.muted, lineHeight: 1.75, marginBottom: 36, maxWidth: 260 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          A moment crafted just for you. The story is about to begin.
        </motion.p>
        <Btn label="Reveal the invitation ✨" onClick={() => goTo('card')} delay={0.9} />
      </div>
    </motion.div>
  );
}
