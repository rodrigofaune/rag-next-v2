import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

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
    <html lang="en">
      <body className={`${inter.className} antialiased bg-background-primary text-text-primary`}>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}