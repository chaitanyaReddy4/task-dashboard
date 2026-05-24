import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Screening Dashboard — Task Management',
  description: 'Track and manage your job application screening tasks with a beautiful Kanban board.',
  keywords: ['task management', 'kanban', 'job screening', 'dashboard'],
  authors: [{ name: 'Screening Dashboard' }],
  openGraph: {
    title: 'Screening Dashboard',
    description: 'Manage job application screening tasks efficiently.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased font-sans">
        <Providers>
          {children}
        </Providers>
        <Toaster
          position="top-right"
          theme="dark"
          richColors
          closeButton
          toastOptions={{
            style: {
              background: '#1a1a2e',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
            },
          }}
        />
      </body>
    </html>
  );
}
