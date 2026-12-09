export default function manifest() {
  return {
    name: 'کلینیک نورا — دندانپزشکی تجریش',
    short_name: 'کلینیک نورا',
    description: 'کلینیک دندانپزشکی نورا در تجریش؛ نوبت‌دهی آنلاین ۲۴ ساعته.',
    start_url: '/',
    display: 'standalone',
    background_color: '#205E8C',
    theme_color: '#205E8C',
    lang: 'fa',
    dir: 'rtl',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
