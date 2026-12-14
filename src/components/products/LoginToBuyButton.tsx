'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { isListed } from '@/lib/catalog';

/** Sends a visitor to sign in, then to this product in the portal shop. A product the shop does not sell links to contact. */
const BUTTON = 'flex w-full items-center justify-center rounded-full border border-[#0B0F14] bg-[#0B0F14] px-5 py-3 font-dm-sans text-[12px] font-medium tracking-[-0.01em] text-white outline-none transition-colors duration-300 hover:border-[#4FC3D0] hover:bg-[#4FC3D0] hover:text-[#0B0F14] focus-visible:ring-2 focus-visible:ring-[#4FC3D0] focus-visible:ring-offset-2 sm:py-3.5 sm:text-[13px]';

export default function LoginToBuyButton({ slug }: { slug: string }) {
  const t = useTranslations('Components.LoginToBuy');
  if (!isListed(slug)) return <Link href="/contact" className={BUTTON}>{t('contact')}</Link>;
  const next = `/client/shop/${slug}`;
  return (
    // a plain link: the portal is not part of the localized site, so no language prefix
    <a
      href={`/login?next=${encodeURIComponent(next)}`}
      rel="nofollow"
      className={BUTTON}
    >
      {t('label')}
    </a>
  );
}
