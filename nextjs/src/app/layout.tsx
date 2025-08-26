import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
// import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'RAG Chat v2',
  description: 'Modern RAG Chat Interface built with Next.js, React 19, and TypeScript',
  keywords: ['AI', 'Chat', 'RAG', 'Assistant'],
  authors: [{ name: 'RAG Chat Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased bg-slate-900 text-slate-100 h-full`}>
        <div id="root" className="h-full">{children}</div>
      </body>
    </html>
  );
}