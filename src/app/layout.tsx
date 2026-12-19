import type { Metadata } from 'next';
import './globals.css';
import './humanized.css';
import GlobalMobileNav from './components/global-mobile-nav';
import GlobalLocalization from './components/global-localization';
import { CartProvider } from './components/cart-context';
import { MarketplacePreferencesBar, MarketplacePreferencesProvider } from './components/marketplace-preferences';
export const metadata: Metadata = { title: 'NexaMarket | One marketplace. Thousands of stores.', description: 'Discover trusted stores, compare products and shop in one marketplace.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><MarketplacePreferencesProvider><MarketplacePreferencesBar /><GlobalLocalization /><CartProvider>{children}</CartProvider><GlobalMobileNav /></MarketplacePreferencesProvider></body></html>; }
