'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, type MouseEvent } from 'react';

const FLAG = 'authLeaving';
const CLOSE_MS = 560;

/** A link between the sign-in pages: the dark panel closes first, then the next page opens it again. */
export function SwapLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => { router.prefetch(href); }, [router, href]);

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    // new tab, new window and reduced motion behave like any link
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    const root = document.documentElement;
    root.dataset[FLAG] = '1';
    window.setTimeout(() => router.push(href), CLOSE_MS);
    // if the next page never arrives, do not leave this one closed
    window.setTimeout(() => { delete root.dataset[FLAG]; }, 6000);
  };

  return <Link href={href} onClick={go} className={className}>{children}</Link>;
}

/** Placed in the frame of every sign-in page: reopens the panel before the new page is first painted. */
export function SwapArrival() {
  useLayoutEffect(() => { delete document.documentElement.dataset[FLAG]; }, []);
  return null;
}

/** The pill button of the dark panel offers whichever of the two pages you are not on. */
export function SwapButton({ className }: { className: string }) {
  const onSignup = usePathname() === '/signup';
  return <SwapLink href={onSignup ? '/login' : '/signup'} className={className}>{onSignup ? 'Sign in' : 'Join us'}</SwapLink>;
}
