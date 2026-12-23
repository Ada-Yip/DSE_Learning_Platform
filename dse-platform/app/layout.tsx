import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DSE Conquer',
  description: 'AI-powered personalized learning for HKDSE Mathematics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}