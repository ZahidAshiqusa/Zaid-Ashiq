import type { Metadata } from 'next';
import './globals.css';
import { SitePreloader } from '@/components/SitePreloader';

export const metadata: Metadata = {
  title: 'Zahid Hussain — Web Tools Studio & Developer Portfolio',
  description:
    'Categorized web tools directory and developer portfolio of Zahid Hussain — E-Commerce, Web Implementation & Digital Advertising Specialist.',
  openGraph: {
    title: 'Zahid Hussain — Web Tools Studio & Developer Portfolio',
    description:
      'Explore categorized downloaders, converters, cyber tools, educational calculators, PDF studio, and developer profile of Zahid Hussain.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zahid Hussain — Web Tools Studio & Developer Portfolio',
    description:
      'Explore categorized downloaders, converters, cyber tools, educational calculators, PDF studio, and developer profile of Zahid Hussain.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Orbitron:wght@500;600;700;800&family=Outfit:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#F6F7F9] text-slate-900 font-sans antialiased overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900"
      >
        <SitePreloader />
        {children}
      </body>
    </html>
  );
}
