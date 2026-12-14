import { NextResponse } from 'next/server';
import { getPortalUser } from '@/lib/portal/auth';
import { getSupabasePublicConfig, isPortalEnabled } from '@/lib/portal/config';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' } as const;

/** Lets the public navbar show who is signed in (the session cookie is httpOnly, so the browser cannot tell by itself). Returns only the caller's own e-mail, or null. */
export async function GET() {
  if (!isPortalEnabled() || !getSupabasePublicConfig().ok) return NextResponse.json({ email: null }, { headers: NO_STORE });
  const user = await getPortalUser();
  return NextResponse.json({ email: user?.email ?? null }, { headers: NO_STORE });
}
