import { listWorks, listReels } from './content';

// کدام صفحه‌های اختیاری محتوا دارند؟ (برای لینک‌ها، نقشه‌ی سایت و noindex)
export function siteState() {
  return { works: listWorks().length > 0, reels: listReels().some((r) => r.video) };
}
