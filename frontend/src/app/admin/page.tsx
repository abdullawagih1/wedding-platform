'use client';

import { useState, useEffect, useRef } from 'react';
import { adminApi } from '../../lib/api';

interface Stats {
  totalInvites: number;
  totalViews: number;
  rsvp: { yes: number; no: number; maybe: number; pending: number };
  dropOff: Record<string, number>;
}

export default function AdminDashboard() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [guests, setGuests] = useState<any[]>([]);
  const [tab, setTab] = useState<'overview' | 'guests' | 'settings'>('overview');
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const selectAbortRef = useRef<{ cancelled: boolean }>({ cancelled: false });

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (token) {
      setIsLoggedIn(true);
      loadEvents();
    } else {
      setLoading(false);
    }
  }, []);

  const loadEvents = async () => {
    try {
      const evs = await adminApi.listEvents();
      setEvents(evs);
      if (evs.length > 0) selectEvent(evs[0]);
    } catch {
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  const selectEvent = async (ev: any) => {
    // Cancel any in-flight request for a previously selected event
    selectAbortRef.current.cancelled = true;
    const current = { cancelled: false };
    selectAbortRef.current = current;

    setSelectedEvent(ev);
    try {
      const [s, g] = await Promise.all([
        adminApi.getAnalytics(ev.slug),
        adminApi.listGuests(ev.slug),
      ]);
      if (!current.cancelled) {
        setStats(s);
        setGuests(g);
      }
    } catch {
      // stale request cancelled — ignore
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await adminApi.login(loginForm.email, loginForm.password);
      setIsLoggedIn(true);
      loadEvents();
    } catch (err: any) {
      setLoginError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const copyLink = async (guestId: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(guestId);
    setTimeout(() => setCopiedId((prev) => (prev === guestId ? null : prev)), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0e0d1a] flex items-center justify-center">
        <div className="text-white/50 text-sm tracking-widest">Loading…</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0e0d1a] flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <h1 className="font-serif text-3xl font-light text-white mb-2">Admin</h1>
          <p className="text-white/40 text-sm mb-8">Wedding Platform Dashboard</p>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/30 text-sm outline-none focus:border-[#534AB7]"
            />
            <input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/30 text-sm outline-none focus:border-[#534AB7]"
            />
            {loginError && <p className="text-red-400 text-sm">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-[#534AB7] text-white text-sm hover:bg-[#3C3489] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loginLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f7fe] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0e0d1a] shrink-0 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <h1 className="font-serif text-xl font-light text-white">Wedding Platform</h1>
          <p className="text-white/40 text-xs mt-1">Admin Dashboard</p>
        </div>

        <nav className="p-4 flex-1">
          <p className="text-[10px] tracking-[2px] uppercase text-white/30 mb-3">Events</p>
          {events.map(ev => (
            <button
              key={ev.id}
              onClick={() => selectEvent(ev)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                selectedEvent?.id === ev.id ? 'bg-[#534AB7] text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {ev.brideName} & {ev.groomName}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => { localStorage.removeItem('auth_token'); setIsLoggedIn(false); }}
            className="text-xs text-white/30 hover:text-white/60 transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8">
        {selectedEvent && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-[#1a1830]">
                  {selectedEvent.brideName} &amp; {selectedEvent.groomName}
                </h2>
                <p className="text-[#9490b0] text-sm mt-1">{selectedEvent.slug}</p>
              </div>
              <div className="flex gap-2">
                {(['overview', 'guests', 'settings'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                      tab === t ? 'bg-[#534AB7] text-white' : 'bg-white text-[#5a5675] hover:bg-[#EEEDFE]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Overview tab */}
            {tab === 'overview' && stats && (
              <div>
                <div className="grid grid-cols-4 gap-4 mb-8">
                  {[
                    { label: 'Total Invites', value: stats.totalInvites, color: 'text-[#534AB7]' },
                    { label: 'Total Views', value: stats.totalViews, color: 'text-[#1a1830]' },
                    { label: "RSVP: Yes", value: stats.rsvp.yes, color: 'text-green-600' },
                    { label: 'Pending', value: stats.rsvp.pending, color: 'text-orange-500' },
                  ].map(card => (
                    <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-[rgba(83,74,183,0.08)]">
                      <p className="text-[11px] tracking-[2px] uppercase text-[#9490b0] mb-2">{card.label}</p>
                      <p className={`text-3xl font-semibold ${card.color}`}>{card.value}</p>
                    </div>
                  ))}
                </div>

                {/* RSVP breakdown */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[rgba(83,74,183,0.08)] mb-6">
                  <h3 className="font-medium text-[#1a1830] mb-4">RSVP Breakdown</h3>
                  <div className="flex gap-4">
                    {[
                      { label: 'Yes', count: stats.rsvp.yes, color: 'bg-green-400' },
                      { label: 'Maybe', count: stats.rsvp.maybe, color: 'bg-orange-400' },
                      { label: 'No', count: stats.rsvp.no, color: 'bg-red-400' },
                      { label: 'Pending', count: stats.rsvp.pending, color: 'bg-gray-200' },
                    ].map(({ label, count, color }) => {
                      const pct = stats.totalInvites > 0 ? Math.round((count / stats.totalInvites) * 100) : 0;
                      return (
                        <div key={label} className="flex-1">
                          <div className="flex justify-between text-xs text-[#9490b0] mb-1">
                            <span>{label}</span><span>{pct}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                            <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-sm font-medium text-[#1a1830] mt-1">{count}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Drop-off */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[rgba(83,74,183,0.08)]">
                  <h3 className="font-medium text-[#1a1830] mb-4">Screen Drop-off Rate</h3>
                  <div className="flex flex-col gap-3">
                    {Object.entries(stats.dropOff).map(([screen, rate]) => (
                      <div key={screen} className="flex items-center gap-4">
                        <span className="text-xs text-[#9490b0] w-24 shrink-0">{screen}</span>
                        <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#534AB7] transition-all duration-700"
                            style={{ width: `${Math.round((rate as number) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-[#1a1830] w-10 text-right">
                          {Math.round((rate as number) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Guests tab */}
            {tab === 'guests' && (
              <div>
                <div className="bg-white rounded-2xl shadow-sm border border-[rgba(83,74,183,0.08)] overflow-hidden">
                  <div className="p-5 border-b border-[rgba(83,74,183,0.08)] flex justify-between items-center">
                    <h3 className="font-medium text-[#1a1830]">Guest List ({guests.length})</h3>
                    <button className="text-xs px-3 py-2 rounded-lg bg-[#534AB7] text-white hover:bg-[#3C3489] transition-colors">
                      + Add Guest
                    </button>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[rgba(83,74,183,0.08)] text-[#9490b0] text-xs uppercase tracking-wider">
                        <th className="text-left p-4 font-normal">Name</th>
                        <th className="text-left p-4 font-normal">Relation</th>
                        <th className="text-left p-4 font-normal">Views</th>
                        <th className="text-left p-4 font-normal">RSVP</th>
                        <th className="text-left p-4 font-normal">Invite Link</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guests.map(guest => (
                        <tr key={guest.id} className="border-b border-[rgba(83,74,183,0.05)] hover:bg-[#f8f7fe]">
                          <td className="p-4 font-medium text-[#1a1830]">{guest.name}</td>
                          <td className="p-4 text-[#5a5675] capitalize">{guest.relation.toLowerCase()}</td>
                          <td className="p-4 text-[#5a5675]">{guest.viewCount}</td>
                          <td className="p-4">
                            {guest.rsvp ? (
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                guest.rsvp.response === 'YES' ? 'bg-green-100 text-green-700' :
                                guest.rsvp.response === 'NO' ? 'bg-red-100 text-red-700' :
                                'bg-orange-100 text-orange-700'
                              }`}>
                                {guest.rsvp.response}
                              </span>
                            ) : (
                              <span className="text-xs text-[#9490b0]">Pending</span>
                            )}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => copyLink(guest.id, guest.inviteUrl)}
                              className={`text-xs transition-colors ${copiedId === guest.id ? 'text-green-600 font-medium' : 'text-[#534AB7] hover:underline'}`}
                            >
                              {copiedId === guest.id ? 'Copied!' : 'Copy link'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
