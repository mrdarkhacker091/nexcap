import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NEXUS CAPTCHA — Advanced Human Verification',
  description: 'One API. One Integration. Multiple Layers of Protection. LORD SATANUS.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
