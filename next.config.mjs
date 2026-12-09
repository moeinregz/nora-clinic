/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig = {
  // ماژول‌های بومی (native) نباید باندل شوند؛ بدون این، better-sqlite3 در Next کار نمی‌کند
  serverExternalPackages: ['better-sqlite3', 'sharp'],
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // فایل‌های ثابت برند: کش بلندمدت
      { source: '/:file(icon-192.png|icon-512.png|og-default.webp)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};

export default nextConfig;
