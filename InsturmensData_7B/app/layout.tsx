import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Instruments Data | 7B',
  description: 'Catálogo de instrumentos aeronáuticos',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
