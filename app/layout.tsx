import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Montserrat, Poppins } from 'next/font/google';
import { csp } from '../lib/csp';
import './globals.css';

const heading = Montserrat({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-heading' });
const body = Poppins({ subsets: ['latin', 'devanagari'], weight: ['400', '500'], variable: '--font-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

export const metadata: Metadata = { title: 'CinePrompt Studio', description: 'Build cinematic prompts for AI video and compare every camera, lens and light by picture.' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${heading.variable} ${body.variable} ${mono.variable}`}>{process.env.STATIC_EXPORT && <head><meta httpEquiv="Content-Security-Policy" content={csp} /><meta name="referrer" content="strict-origin-when-cross-origin" /></head>}<body>{children}</body></html>;
}
