'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInviteStore } from '../../store/inviteStore';
import { submitRsvp, getQrCode } from '../../lib/api';

const C = {
  primary: '#534AB7', dark: '#3C3489', light: '#EEEDFE',
  accent: '#D4537E', gold: '#C9A84C',
  ink: '#1a1830', muted: '#5a5675', subtle: '#9490b0',
  bg: '#0e0d1a', bgMid: '#1a1830', surface: '#faf9ff',
};
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS  = "'DM Sans', system-ui, sans-serif";
const PV = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -24 } };
const PT = { duration: 0.55, ease: [0.22, 1, 0.36, 1] as any };

// ─── COUNTDOWN HOOK ───────────────────────────────────────
function useCountdown(targetDate?: string) {
  const calc = useCallback(() => {
    if (!targetDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    return {
      days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      isPast:  false,
    };
  }, [targetDate]);

  const [time, setTime] = useState(calc);
  useEffect(() => {
    setTime(calc());
    const iv = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(iv);
  }, [calc]);
  return time;
}

function CountUnit({ value, label }: { value: number; label: string }) {
  const display = String(value).padStart(2, '0');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{
        width: 56, height: 60, borderRadius: 12, position: 'relative', overflow: 'hidden',
        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 4px 12px rgba(0,0,0,0.3)',
      }}>
        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'rgba(0,0,0,0.2)', zIndex: 2 }} />
        <AnimatePresence mode="wait">
          <motion.span key={display}
            style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 400, color: 'white', lineHeight: 1, position: 'relative', zIndex: 1 }}
            initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}>
            {display}
          </motion.span>
        </AnimatePresence>
      </div>
      <span style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginTop: 7 }}>
        {label}
      </span>
    </div>
  );
}

function Colon() {
  return <span style={{ fontFamily: SERIF, fontSize: 24, color: 'rgba(255,255,255,0.3)', paddingBottom: 14, lineHeight: 1, alignSelf: 'center' }}>:</span>;
}

// ─── INVITATION CARD ─────────────────────────────────────
export function InvitationCardScreen({ token }: { token: string }) {
  const { goTo, payload } = useInviteStore();
  const ev = payload?.event;
  const countdown = useCountdown(ev?.date);

  const dateStr = ev?.date
    ? new Date(ev.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ position: 'absolute', inset: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 24px 40px', background: `linear-gradient(180deg, ${C.surface} 0%, ${C.light} 100%)` }}>

      <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, borderRadius: '50%', background: `${C.primary}06`, transform: 'translate(33%,-33%)', pointerEvents: 'none' }} />

      <motion.div
        style={{ width: '100%', maxWidth: 340, borderRadius: 24, overflow: 'hidden', position: 'relative', zIndex: 1, background: 'linear-gradient(145deg, #ffffff, #faf9ff)', boxShadow: `0 32px 80px ${C.primary}20, 0 8px 24px ${C.primary}10`, border: `1px solid ${C.primary}12` }}
        initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 120, damping: 14 }}>

        <div style={{ height: 4, background: `linear-gradient(90deg, ${C.primary}, ${C.accent}, ${C.gold})` }} />

        <div style={{ padding: '28px 28px 20px', textAlign: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden' }}>
            <span style={{ fontFamily: SERIF, fontSize: 170, fontWeight: 300, color: `${C.primary}04`, lineHeight: 1, userSelect: 'none' }}>&amp;</span>
          </div>
          <p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 5, textTransform: 'uppercase', color: C.primary, marginBottom: 16, fontWeight: 500, position: 'relative' }}>Wedding Invitation</p>
          <div style={{ position: 'relative' }}>
            <h2 style={{ fontFamily: SERIF, fontSize: 46, fontWeight: 300, color: C.ink, lineHeight: 1.05, margin: 0 }}>{ev?.brideName ?? 'Bride'}</h2>
            <p style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 300, color: C.accent, margin: '2px 0' }}>&amp;</p>
            <h2 style={{ fontFamily: SERIF, fontSize: 46, fontWeight: 300, color: C.ink, lineHeight: 1.05, margin: '0 0 14px' }}>{ev?.groomName ?? 'Groom'}</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 auto 14px', maxWidth: 200 }}>
            <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, transparent, ${C.gold}50)` }} />
            <span style={{ color: C.gold, fontSize: 10 }}>✦ ✦ ✦</span>
            <div style={{ flex: 1, height: 1, background: `linear-gradient(270deg, transparent, ${C.gold}50)` }} />
          </div>
          <div style={{ background: C.light, borderRadius: 14, padding: '14px 16px', marginBottom: 14, textAlign: 'left' }}>
            {[
              { icon: '📅', label: 'Date',  value: dateStr },
              { icon: '🕕', label: 'Time',  value: '6:00 PM onwards' },
              { icon: '📍', label: 'Venue', value: ev?.venue.name ?? '—', sub: ev?.venue.city },
            ].map(({ icon, label, value, sub }, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: i < 2 ? 10 : 0 }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, boxShadow: `0 2px 8px ${C.primary}15` }}>{icon}</div>
                <div>
                  <p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: C.subtle, marginBottom: 1 }}>{label}</p>
                  <p style={{ fontFamily: SANS, fontSize: 13, fontWeight: 600, color: C.ink, lineHeight: 1.3 }}>{value}</p>
                  {sub && <p style={{ fontFamily: SANS, fontSize: 11, color: C.subtle }}>{sub}</p>}
                </div>
              </div>
            ))}
          </div>
          <p style={{ fontFamily: SERIF, fontSize: 14, fontStyle: 'italic', color: C.subtle }}>{ev?.tagline ?? '"Two hearts, one forever."'}</p>
        </div>

        {/* Countdown */}
        <motion.div style={{ background: `linear-gradient(135deg, ${C.primary} 0%, ${C.dark} 100%)`, padding: '18px 16px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          {countdown.isPast ? (
            <>
              <p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginBottom: 10 }}>The celebration has begun</p>
              <p style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 300, color: 'white' }}>🎉 Today is the day!</p>
            </>
          ) : (
            <>
              <p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>Counting down to the big day</p>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <CountUnit value={countdown.days}    label="Days"    />
                <Colon />
                <CountUnit value={countdown.hours}   label="Hours"   />
                <Colon />
                <CountUnit value={countdown.minutes} label="Minutes" />
                <Colon />
                <CountUnit value={countdown.seconds} label="Seconds" />
              </div>
            </>
          )}
        </motion.div>

        <div style={{ height: 4, background: `linear-gradient(90deg, ${C.gold}, ${C.accent}, ${C.primary})` }} />
      </motion.div>

      <motion.button onClick={() => goTo('memories')}
        style={{ fontFamily: SANS, fontSize: 13, fontWeight: 500, color: C.primary, cursor: 'pointer', background: 'white', border: `1px solid ${C.primary}35`, borderRadius: 99, padding: '12px 28px', marginTop: 20, position: 'relative', zIndex: 1, boxShadow: `0 4px 16px ${C.primary}15` }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        whileTap={{ scale: 0.97 }}>
        Read their story →
      </motion.button>
    </motion.div>
  );
}

// ─── DATE BADGE ───────────────────────────────────────────
function DateBadge({ dateStr, isLast }: { dateStr: string; isLast: boolean }) {
  // Parse "18, April, 2025"
  const parts = dateStr.split(', ');
  const day   = parts[0] ?? '';
  const month = parts[1] ?? '';
  const year  = parts[2] ?? '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, position: 'relative' }}>
      {/* Date card */}
      <div style={{
        width: 52, borderRadius: 12, overflow: 'hidden', flexShrink: 0,
        boxShadow: isLast
          ? `0 4px 20px ${C.primary}50`
          : `0 2px 12px rgba(0,0,0,0.3)`,
        border: isLast
          ? `1px solid ${C.gold}60`
          : '1px solid rgba(255,255,255,0.08)',
      }}>
        {/* Month header */}
        <div style={{
          background: isLast
            ? `linear-gradient(135deg, ${C.gold}, #a07c28)`
            : `linear-gradient(135deg, ${C.primary}, ${C.dark})`,
          padding: '4px 4px 3px',
          textAlign: 'center',
        }}>
          <span style={{ fontFamily: SANS, fontSize: 8, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: 'white' }}>
            {month.slice(0, 3)}
          </span>
        </div>
        {/* Day + Year */}
        <div style={{ background: isLast ? '#1a1810' : '#12111f', padding: '6px 4px 5px', textAlign: 'center' }}>
          <div style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400, color: isLast ? C.gold : 'white', lineHeight: 1 }}>
            {day}
          </div>
          <div style={{ fontFamily: SANS, fontSize: 8, color: 'rgba(255,255,255,0.3)', marginTop: 2, letterSpacing: 0.5 }}>
            {year}
          </div>
        </div>
      </div>

      {/* Connector line */}
      {!isLast && (
        <div style={{ width: 1, height: 40, marginTop: 6, background: `linear-gradient(180deg, ${C.primary}50, transparent)` }} />
      )}
    </div>
  );
}

// ─── STORY EVENTS ─────────────────────────────────────────
const STORY_EVENTS = [
  {
    date: '18, April, 2025',
    title: 'The First Look',
    quote: 'A glance that lasted a second — but somehow, changed everything.',
    color: C.primary,
  },
  {
    date: '25, May, 2025',
    title: 'The Engagement',
    quote: 'He asked. The world held its breath. She said yes — and it exhaled.',
    color: C.accent,
  },
  {
    date: '07, September, 2025',
    title: 'The First Date',
    quote: 'Two people, one table, a thousand unspoken words — and the realisation that this was just the beginning.',
    color: '#7C5CBF',
  },
  {
    date: '26, June, 2026',
    title: 'Forever Begins',
    quote: 'Every love story is beautiful — but ours is our favourite.',
    color: C.gold,
    isLast: true,
  },
];

// ─── MEMORIES ────────────────────────────────────────────
export function MemoriesScreen({ token }: { token: string }) {
  const { goTo } = useInviteStore();

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ position: 'absolute', inset: 0, overflowY: 'auto', background: `linear-gradient(160deg, ${C.bg}, ${C.bgMid})` }}>

      {/* Subtle star particles */}
      {[...Array(10)].map((_, i) => (
        <motion.div key={i} style={{ position: 'fixed', borderRadius: '50%', background: 'white', width: 1 + Math.random(), height: 1 + Math.random(), left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, pointerEvents: 'none' }}
          animate={{ opacity: [0.03, 0.2, 0.03] }} transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }} />
      ))}

      <div style={{ padding: '52px 24px 48px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: C.primary, marginBottom: 6, fontWeight: 500 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          Their journey
        </motion.p>
        <motion.h2 style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 300, color: 'white', marginBottom: 6, lineHeight: 1.2 }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          A story worth<br /><em style={{ color: C.accent }}>telling forever</em>
        </motion.h2>
        <motion.div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div style={{ width: 32, height: 1, background: `linear-gradient(90deg, ${C.primary}, transparent)` }} />
          <span style={{ color: C.accent, fontSize: 8 }}>✦</span>
        </motion.div>

        {/* Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {STORY_EVENTS.map((ev, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.18 }}
              style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: i < STORY_EVENTS.length - 1 ? 0 : 0 }}
            >
              {/* Date badge with connector */}
              <DateBadge dateStr={ev.date} isLast={!!ev.isLast} />

              {/* Content card */}
              <motion.div
                style={{
                  flex: 1, borderRadius: 16, padding: '14px 16px',
                  marginBottom: i < STORY_EVENTS.length - 1 ? 16 : 0,
                  background: ev.isLast
                    ? `linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.05))`
                    : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${ev.isLast ? `${C.gold}30` : 'rgba(255,255,255,0.07)'}`,
                  boxShadow: ev.isLast ? `0 4px 24px ${C.gold}15` : 'none',
                }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                {/* Title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: ev.isLast ? C.gold : ev.color, flexShrink: 0 }} />
                  <p style={{ fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: ev.isLast ? C.gold : 'rgba(255,255,255,0.55)' }}>
                    {ev.title}
                  </p>
                </div>

                {/* Quote */}
                <p style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 300, fontStyle: 'italic', color: ev.isLast ? `${C.gold}dd` : 'rgba(255,255,255,0.82)', lineHeight: 1.6 }}>
                  "{ev.quote}"
                </p>

                {/* Last event ribbon */}
                {ev.isLast && (
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${C.gold}40, transparent)` }} />
                    <span style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: `${C.gold}80` }}>the wedding day</span>
                    <div style={{ flex: 1, height: 1, background: `linear-gradient(270deg, ${C.gold}40, transparent)` }} />
                  </div>
                )}
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.button onClick={() => goTo('details')}
          style={{ fontFamily: SANS, fontSize: 13, fontWeight: 500, color: 'white', cursor: 'pointer', background: `linear-gradient(135deg, ${C.primary}, ${C.dark})`, border: 'none', borderRadius: 99, padding: '14px 32px', width: '100%', boxShadow: `0 8px 32px ${C.primary}45`, marginTop: 28 }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          whileTap={{ scale: 0.97 }} whileHover={{ y: -2 }}>
          See the details →
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── DETAILS ─────────────────────────────────────────────
export function DetailsScreen({ token }: { token: string }) {
  const { goTo, payload } = useInviteStore();
  const venue = payload?.event.venue;
  const [qrData, setQrData] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    getQrCode(token)
      .then(({ qr }) => setQrData(qr))
      .catch(() => setQrError(true));
  }, [token]);

  const dateStr = payload?.event.date
    ? new Date(payload.event.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ position: 'absolute', inset: 0, overflowY: 'auto', background: `linear-gradient(180deg, ${C.surface}, ${C.light})` }}>

      <div style={{ padding: '56px 24px 40px', position: 'relative', zIndex: 1 }}>
        <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: C.primary, marginBottom: 8, fontWeight: 500 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>You're invited</motion.p>
        <motion.h2 style={{ fontFamily: SERIF, fontSize: 32, fontWeight: 300, color: C.ink, marginBottom: 24 }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>Event details</motion.h2>

        {[
          { icon: '📅', label: 'Date & Time', l1: dateStr,           l2: '6:00 PM onwards',                         d: 0.25 },
          { icon: '📍', label: 'Venue',       l1: venue?.name ?? '—', l2: `${venue?.city}, ${venue?.country}`,       d: 0.32 },
          { icon: '👔', label: 'Dress Code',  l1: 'Formal Attire',    l2: 'Smart elegant preferred',                 d: 0.39 },
        ].map(({ icon, label, l1, l2, d }) => (
          <motion.div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: 16, borderRadius: 16, marginBottom: 12, background: 'white', border: `1px solid ${C.primary}10`, boxShadow: `0 4px 16px ${C.primary}08` }}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: d }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, background: `linear-gradient(135deg, ${C.light}, ${C.surface})`, border: `1px solid ${C.primary}15` }}>
              {icon}
            </div>
            <div>
              <p style={{ fontFamily: SANS, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: C.subtle, marginBottom: 3 }}>{label}</p>
              <p style={{ fontFamily: SANS, fontSize: 13, fontWeight: 600, color: C.ink }}>{l1}</p>
              <p style={{ fontFamily: SANS, fontSize: 12, color: C.subtle }}>{l2}</p>
            </div>
          </motion.div>
        ))}

        {qrData ? (
          <motion.div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, borderRadius: 16, marginBottom: 12, background: 'white', border: `1px solid ${C.primary}10`, boxShadow: `0 4px 16px ${C.primary}08` }}
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.46 }}>
            <div style={{ padding: 12, borderRadius: 12, background: C.light, marginBottom: 8 }}>
              <img src={qrData} alt="QR" style={{ width: 110, height: 110, display: 'block' }} />
            </div>
            <p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: C.subtle }}>Scan for location</p>
          </motion.div>
        ) : qrError ? (
          <motion.div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderRadius: 16, marginBottom: 12, background: 'white', border: `1px solid ${C.primary}10` }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.46 }}>
            <span style={{ fontSize: 20 }}>🗺️</span>
            <p style={{ fontFamily: SANS, fontSize: 12, color: C.subtle }}>QR code unavailable — use the directions button below.</p>
          </motion.div>
        ) : null}

        <motion.a href={venue?.mapLink ?? `https://maps.google.com/?q=${encodeURIComponent(venue?.name ?? '')}`}
          target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: SANS, fontSize: 13, fontWeight: 500, color: C.primary, textDecoration: 'none', padding: '14px 24px', borderRadius: 16, marginBottom: 12, background: 'white', border: `1px solid ${C.primary}25`, boxShadow: `0 4px 16px ${C.primary}08` }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.53 }}>
          🗺️ Get Directions
        </motion.a>

        <motion.button onClick={() => goTo('rsvp')}
          style={{ fontFamily: SANS, fontSize: 13, fontWeight: 500, color: 'white', cursor: 'pointer', background: `linear-gradient(135deg, ${C.primary}, ${C.dark})`, border: 'none', borderRadius: 99, padding: '14px 24px', width: '100%', boxShadow: `0 8px 32px ${C.primary}45` }}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          whileTap={{ scale: 0.97 }} whileHover={{ y: -2 }}>
          Continue to RSVP →
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── RSVP ────────────────────────────────────────────────
const OPTS = [
  { key: 'YES',   emoji: '😍', label: "Yes, I'll be there!",     color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.35)'  },
  { key: 'MAYBE', emoji: '🙈', label: "I'll try my best",        color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.35)' },
  { key: 'NO',    emoji: '😔', label: "Can't make it this time", color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.35)'  },
] as const;

const MSG = {
  YES:   "We can't wait to celebrate with you! 🎉",
  MAYBE: "We hope to see you there — fingers crossed! 🤞",
  NO:    "We'll miss you. Thank you for letting us know. 💙",
};

export function RsvpScreen({ token }: { token: string }) {
  const { setRsvp, rsvpResponse, rsvpSubmitted } = useInviteStore();
  const [loading, setLoading]   = useState(false);
  const [message, setMessage]   = useState('');
  const [confetti, setConfetti] = useState(false);

  const handle = async (response: 'YES' | 'NO' | 'MAYBE') => {
    if (rsvpSubmitted || loading) return;
    setLoading(true);
    if (response === 'YES') setConfetti(true);
    try {
      const res = await submitRsvp({ token, response });
      setRsvp(response);
      setMessage(res.message || MSG[response]);
    } catch {
      setRsvp(response);
      setMessage(MSG[response]);
    } finally { setLoading(false); }
  };

  return (
    <motion.div variants={PV} initial="initial" animate="animate" exit="exit" transition={PT}
      style={{ position: 'absolute', inset: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 28px', textAlign: 'center', background: `linear-gradient(160deg, ${C.bg}, ${C.bgMid})` }}>

      <AnimatePresence>
        {confetti && [...Array(14)].map((_, i) => (
          <motion.div key={i}
            style={{ position: 'fixed', width: 8, height: 8, borderRadius: 2, background: [C.primary,C.accent,C.gold,'#7ed56f'][i%4], left: `${20+Math.random()*60}%`, top: '45%', zIndex: 50 }}
            initial={{ opacity: 1, y: 0, rotate: 0 }}
            animate={{ opacity: 0, y: -180, rotate: 360*(Math.random()>0.5?1:-1), x: (Math.random()-0.5)*100 }}
            transition={{ duration: 1.2+Math.random()*0.5, ease: 'easeOut' }} />
        ))}
      </AnimatePresence>

      <motion.div style={{ fontSize: 56, marginBottom: 20 }}
        initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}>💙</motion.div>

      <motion.p style={{ fontFamily: SANS, fontSize: 10, letterSpacing: 4, textTransform: 'uppercase', color: C.primary, marginBottom: 10, fontWeight: 500 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>One last thing</motion.p>

      <motion.h2 style={{ fontFamily: SERIF, fontSize: 34, fontWeight: 300, color: 'white', marginBottom: 10 }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>Will you join us?</motion.h2>

      <motion.p style={{ fontFamily: SANS, fontSize: 14, color: 'rgba(255,255,255,0.38)', marginBottom: 32, maxWidth: 240 }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        This day won't be the same without you.
      </motion.p>

      <motion.div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 320, marginBottom: 24 }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        {OPTS.map(({ key, emoji, label, color, bg, border }) => {
          const isSel = rsvpSubmitted && rsvpResponse === key;
          return (
            <motion.button key={key} onClick={() => handle(key)} disabled={rsvpSubmitted || loading}
              style={{ fontFamily: SANS, fontSize: 14, textAlign: 'left', cursor: rsvpSubmitted?'default':'pointer', padding: '16px 20px', borderRadius: 18, width: '100%', border: `1px solid ${isSel?border:'rgba(255,255,255,0.07)'}`, background: isSel?bg:'rgba(255,255,255,0.03)', color: isSel?color:rsvpSubmitted?'rgba(255,255,255,0.2)':'rgba(255,255,255,0.78)', display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.2s' }}
              whileTap={{ scale: 0.98 }} whileHover={!rsvpSubmitted?{ scale: 1.01 }:{}}>
              <span style={{ fontSize: 24, flexShrink: 0 }}>{emoji}</span>
              <span style={{ flex: 1 }}>{label}</span>
              {isSel && (
                <motion.span style={{ color, fontWeight: 600, flexShrink: 0 }}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>✓</motion.span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {message && (
          <motion.div style={{ width: '100%', maxWidth: 320, padding: 20, borderRadius: 16, textAlign: 'center', background: `${C.primary}18`, border: `1px solid ${C.primary}30` }}
            initial={{ opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5 }}>
            <p style={{ fontFamily: SERIF, fontSize: 17, fontStyle: 'italic', color: 'rgba(255,255,255,0.75)' }}>{message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}