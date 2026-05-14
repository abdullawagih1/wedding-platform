import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Wedding Invitation',
  description: 'Your exclusive wedding invitation',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(ellipse at 30% 20%, rgba(83,74,183,0.2) 0%, transparent 55%), radial-gradient(ellipse at 80% 80%, rgba(212,83,126,0.15) 0%, transparent 50%), #0e0d1a',
        }}
      >
        {/* Phone-sized container */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '430px',
            height: '100vh',
            maxHeight: '932px',
            overflow: 'hidden',
            background: '#0e0d1a',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.05), 0 32px 80px rgba(0,0,0,0.6)',
          }}
        >
          {children}
        </div>
      </body>
    </html>
  );
}
