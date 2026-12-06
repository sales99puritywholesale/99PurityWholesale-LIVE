'use client';

import { useSearchParams } from 'next/navigation';
import { messageFor } from '@/lib/portal/commerce/messages';
import { FlashToast } from './flash-toast';

/** Shows the result of the application form (the layout cannot read the address bar on the server, so this reads it in the browser). Codes map to fixed copy only. */
export function ApplicationFlash() {
  const sp = useSearchParams();
  const e = sp?.get('e');
  const ok = sp?.get('ok');
  if (e) return <FlashToast kind="error" message={messageFor(e.replace(/[^a-z_]/g, '').slice(0, 40))} stamp={0} />;
  if (ok) return <FlashToast kind="ok" message="Submitted" stamp={0} />;
  return null;
}
