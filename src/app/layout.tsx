import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NXT CAPTCHA — Advanced Human Verification & Security Protection',
  description: 'Stop bots, prevent fraud and secure your platform with NXT CAPTCHA.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
