'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';
import { fetchAiLogs } from '../../lib/api';

const C = { primary: '#534AB7', accent: '#D4537E', bg: '#0e0d1a', bgMid: '#1a1830' };
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";

export function AiScreen({ token }: { token: string }) {
  const { goTo, payload, gameAnswers, aiLogs, setAiLogs } = useInviteStore();
  const [visible, setVisible]   = useState<Array<{ text: string; done?: boolean }>>([]);
  const [showEnd, setShowEnd]   = useState(false);
  const [scanPct, setScanPct]   = useState(0);

  useEffect(() => {
    const firstName = payload?.guest.name.split(' ')[0] ?? 'Guest';

    const run = async () => {
      let logs = aiLogs;
      if (!logs.length) {
        try {
          logs = await fetchAiLogs(firstName, gameAnswers);
          setAiLogs(logs);
        } catch {
          logs = [
            { text: `Scanning ${firstName}'s invitation profile…`, delay: 200 },
            { text: 'Cross-referencing heart coordinates…',         delay: 750 },
            { text: 'Verifying sincerity levels… 99.9%',            delay: 1300 },
            { text: 'Calculating joy resonance…',                   delay: 1900 },
            { text: `${firstName} confirmed. Welcome to the story.`,delay: 2500, done: true },
          ] as any;
          setAiLogs(logs);
        }
      }

      const maxDelay = Math.max(...(logs as any[]).map((l: any) => l.delay));
      const iv = setInterval(() => setScanPct(p => Math.min(p + 2, 100)), maxDelay / 50);

      logs.forEach(({ text, delay, done }: any) => {
        setTimeout(() => setVisible(prev => [...prev, { text, done }]), delay);
      });
      setTimeout(() => { clearInterval(iv); setScanPct(100); setShowEnd(true); }, maxDelay + 400);
      setTimeout(() => goTo('reveal'), maxDelay + 2200);
    };

    run();
  }, []);

  const r = 50;
  const circ = 2 * Math.PI * r;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as any }}
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '0 24px',
        background: `linear-gradient(160deg, ${C.bg} 0%, ${C.bgMid} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Circular progress */}
      <div style={{ position: 'relative', width: 112, height: 112, marginBottom: 28 }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
          <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(83,74,183,0.1)" strokeWidth="2" />
          <motion.circle cx="56" cy="56" r={r} fill="none"
            stroke={`url(#sg)`} strokeWidth="2" strokeLinecap="round"
            strokeDasharray={circ}
            animate={{ strokeDashoffset: circ * (1 - scanPct / 100) }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="sg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={C.primary} />
              <stop offset="100%" stopColor={C.accent} />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: SANS, fontSize: 22, fontWeight: 300, color: 'white' }}>{scanPct}%</span>
          <span style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)' }}>scanning</span>
        </div>
      </div>

      <motion.p style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 300, fontStyle: 'italic', color: 'rgba(255,255,255,0.75)', marginBottom: 20, textAlign: 'center' }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        Processing your connection…
      </motion.p>

      {/* Terminal */}
      <div style={{
        width: '100%', maxWidth: 340, borderRadius: 16, overflow: 'hidden',
        background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
      }}>
        {/* Terminal header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          {['#FF5F57','#FFBD2E','#28C840'].map(bg => (
            <div key={bg} style={{ width: 10, height: 10, borderRadius: '50%', background: bg }} />
          ))}
          <span style={{ fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,0.18)', letterSpacing: 2, marginLeft: 8 }}>INVITE_AI v2.0</span>
        </div>

        {/* Terminal body */}
        <div style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: 12, minHeight: 140, maxHeight: 180, overflowY: 'auto' }}>
          <AnimatePresence>
            {visible.map((log, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, lineHeight: 1.6, color: log.done ? '#7ed56f' : 'rgba(255,255,255,0.45)' }}
              >
                <span style={{ color: log.done ? '#7ed56f' : C.primary, flexShrink: 0 }}>{log.done ? '✓' : '>'}</span>
                <span>{log.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          <motion.span style={{ color: C.primary }}
            animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
            █
          </motion.span>
        </div>
      </div>

      <AnimatePresence>
        {showEnd && (
          <motion.p style={{ fontFamily: SERIF, fontSize: 17, fontStyle: 'italic', color: 'rgba(255,255,255,0.45)', marginTop: 20, textAlign: 'center' }}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            You're officially part of this story.
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
