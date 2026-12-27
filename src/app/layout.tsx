import type { Metadata, Viewport } from 'next';
import './globals.css';
import './humanized.css';
import './workspace-dashboard.css';
import './workspace-shell.css';
import GlobalMobileNav from './components/global-mobile-nav';
import AppInstallPrompt from './components/app-install-prompt';
import GlobalLocalization from './components/global-localization';
import { CartProvider } from './components/cart-context';
import { MarketplacePreferencesProvider } from './components/marketplace-preferences';
import { ProductCompareProvider } from './components/product-compare-context';
import ProductCompareTray from './components/product-compare-tray';
const siteUrl = 'https://nexamarket-web.onrender.com';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'NexaMarket | Discover stores and shop products', template: '%s | NexaMarket' },
  description: 'Discover products from independent stores, compare prices and shop across the NexaMarket marketplace.',
  applicationName: 'NexaMarket',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/nexamarket-icon.svg' },
  appleWebApp: { capable: true, title: 'NexaMarket', statusBarStyle: 'default' },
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
export const viewport: Viewport = { themeColor: '#101c3a', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><MarketplacePreferencesProvider><GlobalLocalization /><ProductCompareProvider><CartProvider>{children}<GlobalMobileNav /><ProductCompareTray /></CartProvider></ProductCompareProvider><AppInstallPrompt /></MarketplacePreferencesProvider></body></html>; }
