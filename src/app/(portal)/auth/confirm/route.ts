import { NextResponse, type NextRequest } from 'next/server';
import { createPortalServerClient } from '@/portal/db/server';
import { getSupabasePublicConfig, isPortalEnabled } from '@/lib/portal/config';
import { PORTAL_LOGIN, PORTAL_RESET } from '@/lib/portal/paths';
import { safeRedirectPath } from '@/lib/portal/validation';
import { welcomeNewAccount } from '@/lib/portal/welcome';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' } as const;
const TYPES = ['email', 'signup', 'recovery'] as const;

function redirectTo(request: NextRequest, path: string): NextResponse {
  const url = request.nextUrl.clone();
  const target = new URL(path, 'http://portal.invalid');
  url.pathname = target.pathname;
  url.search = target.search;
  return NextResponse.redirect(url, { headers: NO_STORE });
}

/**
 * Where the links in the confirm-signup and password-reset e-mails land. Unlike /auth/callback (PKCE), the one-time token hash
 * needs no cookie from the browser that started, so the person is signed in wherever the e-mail is opened (another device, a
 * mail app's browser). The token is single use and checked by the auth server.
 */
export async function GET(request: NextRequest) {
  if (!isPortalEnabled()) return new NextResponse('Not Found', { status: 404, headers: NO_STORE });
  if (!getSupabasePublicConfig().ok) return new NextResponse('Service unavailable', { status: 503, headers: NO_STORE });

  const token = request.nextUrl.searchParams.get('token_hash');
  const type = TYPES.find((t) => t === request.nextUrl.searchParams.get('type'));
  if (!token || token.length > 256 || !type) return redirectTo(request, `${PORTAL_LOGIN}?error=callback`);

  const supabase = createPortalServerClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: token, type });
  if (error) return redirectTo(request, `${PORTAL_LOGIN}?error=callback`);
  await welcomeNewAccount(supabase);
  return redirectTo(request, type === 'recovery' ? PORTAL_RESET : safeRedirectPath(request.nextUrl.searchParams.get('next')));
}
