import { describe, expect, it } from 'vitest';
import { decideRoute } from '@/lib/portal/route-policy';
import { safeRedirectPath } from '@/lib/portal/validation';

const at = (pathname: string, authenticated: boolean) => decideRoute({ pathname, portalEnabled: true, authConfigured: true, authenticated }).type;

describe('password reset routes', () => {
  it('the request page is public, the new-password page needs a session', () => {
    expect(at('/login/forgot', false)).toBe('allow');
    expect(at('/login/reset', false)).toBe('login');
    expect(at('/login/reset', true)).toBe('allow');
    expect(at('/login/reset/x', true)).toBe('not-found');
  });
  it('only the exact new-password path is accepted as a destination outside the portal areas', () => {
    expect(safeRedirectPath('/login/reset')).toBe('/login/reset');
    for (const bad of ['/login/reset/../x', '/login/reset?x=1', '//login/reset', '/login']) expect(safeRedirectPath(bad)).toBe('/client');
  });
});
