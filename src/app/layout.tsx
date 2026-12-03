import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Providers } from './providers';
import { ClientLayout } from './ClientLayout';
import '@/styles/globals.css';

export const metadata = {
  title: 'AXIOM — Placement, Proven.',
  description: 'Placement Operating System for colleges. Connect what students can provably demonstrate with what industry actually demands.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-bg-0 text-ink-1 antialiased">
        <Providers>
          <ClientLayout>{children}</ClientLayout>
        </Providers>
      </body>
    </html>
  );
}