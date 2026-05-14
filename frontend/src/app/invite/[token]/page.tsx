'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { resolveInvite } from '../../../lib/api';
import { useInviteStore } from '../../../store/inviteStore';
import { ScreenManager } from '../../../components/screens/ScreenManager';

export default function InvitePage() {
  const params  = useParams();
  const token   = params?.token as string;
  const { setPayload, setLoading, setError, isLoading, error, payload } = useInviteStore();

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    resolveInvite(token)
      .then((data) => { setPayload(data); setLoading(false); })
      .catch((err) => {
        setError(err.response?.data?.error || 'Invitation not found');
        setLoading(false);
      });
  }, [token]);

  if (error) {
    return (
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#0e0d1a', padding: '2rem', textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>💌</div>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 12 }}>
          Invitation
        </p>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
          {error}
        </p>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <ScreenManager token={token} />
    </div>
  );
}
