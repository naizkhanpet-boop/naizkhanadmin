import type { Metadata } from 'next';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Naizkhan Super Admin',
  robots: { index: false, follow: false },
  icons: { icon: '/logo.png' }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body className="min-h-screen bg-cream font-sans text-brown-ink">{children}</body>
    </html>
  );
}
