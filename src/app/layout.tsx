import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'NexaMarket | One marketplace. Thousands of stores.', description: 'Discover trusted stores, compare products and shop in one marketplace.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
