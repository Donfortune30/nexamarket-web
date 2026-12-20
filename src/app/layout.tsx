import type { Metadata } from 'next';
import './globals.css';
import './humanized.css';
import GlobalMobileNav from './components/global-mobile-nav';
import GlobalLocalization from './components/global-localization';
import { CartProvider } from './components/cart-context';
import { MarketplacePreferencesBar, MarketplacePreferencesProvider } from './components/marketplace-preferences';
const siteUrl = 'https://nexamarket-web.onrender.com';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'NexaMarket | Discover stores and shop products', template: '%s | NexaMarket' },
  description: 'Discover products from independent stores, compare prices and shop across the NexaMarket marketplace.',
  applicationName: 'NexaMarket',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', siteName: 'NexaMarket', url: siteUrl,
    title: 'NexaMarket | Discover stores and shop products',
    description: 'Discover products from independent stores, compare prices and shop across one marketplace.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NexaMarket | Discover stores and shop products',
    description: 'Discover products from independent stores and shop across one marketplace.',
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><MarketplacePreferencesProvider><MarketplacePreferencesBar /><GlobalLocalization /><CartProvider>{children}</CartProvider><GlobalMobileNav /></MarketplacePreferencesProvider></body></html>; }
