'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';

const C = { primary: '#534AB7', accent: '#D4537E', bg: '#0e0d1a', bgMid: '#1a1830' };
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";

export function GameScreen({ token }: { token: string }) {
  const { goTo, payload, addGameAnswer } = useInviteStore();
  const questions = payload?.flowConfig.questions ?? [];
  const relation  = payload?.guest.relation ?? 'FRIEND';

  const [step, setStep]         = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  // If there are no questions (e.g. COLLEAGUE), skip game + maze → go straight to ai
  useEffect(() => {
    if (questions.length === 0) {
      goTo('ai');
    }
  }, [questions.length, goTo]);

  const pick = (idx: number, text: string) => {
    if (selected !== null) return;
    setSelected(idx);
    addGameAnswer(text);

    setTimeout(() => {
      if (step + 1 < questions.length) {
        setStep(s => s + 1);
        setSelected(null);
      } else {
        // All questions answered → go to maze
        goTo('maze');
      }
    }, 600);
  };

  // No questions — show nothing (useEffect will redirect)
  if (questions.length === 0) return null;

  const q = questions[step];
  if (!q) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as any }}
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bgMid} 100%)`,
      }}
    >
      {/* Progress bar */}
      <div style={{ width: '100%', height: 3, background: 'rgba(255,255,255,0.05)', flexShrink: 0 }}>
        <motion.div
          style={{ height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${C.primary}, ${C.accent})` }}
          animate={{ width: `${(step / questions.length) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Step dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, paddingTop: 20, paddingBottom: 8, flexShrink: 0 }}>
        {questions.map((_, i) => (
          <motion.div key={i}
            style={{ borderRadius: 99, height: 8 }}
            animate={{
              width: i === step ? 24 : 8,
              backgroundColor: i < step ? C.primary : i === step ? C.accent : 'rgba(255,255,255,0.1)',
            }}
            transition={{ duration: 0.3 }}
          />
        ))}
      </div>

      {/* Question + Options */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 28px 48px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -32 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Step label */}
            <p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.22)', marginBottom: 18 }}>
              Question {step + 1} of {questions.length}
            </p>

            {/* Question */}
            <h2 style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 300, color: 'white', lineHeight: 1.5, marginBottom: 32, maxWidth: 320 }}>
              {q.q}
            </h2>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {q.opts.map((opt, i) => {
                const isSelected = selected === i;
                const isDimmed   = selected !== null && !isSelected;
                return (
                  <motion.button
                    key={opt}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.09 + 0.1 }}
                    onClick={() => pick(i, opt)}
                    disabled={selected !== null}
                    style={{
                      fontFamily: SANS, fontSize: 14, textAlign: 'left',
                      cursor: selected !== null ? 'default' : 'pointer',
                      padding: '16px 20px', borderRadius: 16,
                      border: `1px solid ${isSelected ? C.primary : 'rgba(255,255,255,0.08)'}`,
                      background: isSelected
                        ? 'linear-gradient(135deg, rgba(83,74,183,0.3), rgba(212,83,126,0.15))'
                        : 'rgba(255,255,255,0.03)',
                      color: isSelected ? 'white' : isDimmed ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.78)',
                      display: 'flex', alignItems: 'center', gap: 14,
                      transition: 'all 0.2s',
                      outline: 'none',
                    }}
                    whileTap={{ scale: 0.98 }}
                    whileHover={selected === null ? { borderColor: `${C.primary}60`, background: 'rgba(83,74,183,0.08)' } : {}}
                  >
                    {/* Letter badge */}
                    <span style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      fontSize: 11, fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: `1px solid ${isSelected ? C.primary : 'rgba(255,255,255,0.15)'}`,
                      background: isSelected ? C.primary : 'transparent',
                      color: isSelected ? 'white' : 'rgba(255,255,255,0.35)',
                      transition: 'all 0.25s',
                      flexShrink: 0,
                    }}>
                      {isSelected ? '✓' : String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
