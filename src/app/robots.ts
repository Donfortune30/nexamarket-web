import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/account', '/cart', '/checkout', '/orders', '/notifications', '/wishlist', '/api/'] }],
    sitemap: 'https://nexamarket-web.onrender.com/sitemap.xml',
    host: 'https://nexamarket-web.onrender.com',
  };
}
