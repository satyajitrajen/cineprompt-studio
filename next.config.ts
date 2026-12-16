import type { NextConfig } from 'next';
import { csp } from './lib/csp';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
// STATIC_EXPORT=1 writes plain files to out/ for static hosts such as GitHub Pages. Those hosts cannot send headers, so app/layout.tsx puts the policy in the page.
const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  ...(basePath && { basePath }),
  ...(process.env.STATIC_EXPORT ? { output: 'export' } : {
    headers: async () => [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: `${csp}; frame-ancestors 'self'` }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] }],
  }),
};
export default config;
