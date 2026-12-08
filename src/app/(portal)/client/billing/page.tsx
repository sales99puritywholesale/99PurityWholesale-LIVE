import { redirect } from 'next/navigation';
import { one, type Sp } from '@/components/portal/commerce-ui';

/** Payments now live on the invoices page; old links and bookmarks land there. */
export default function Page({ searchParams }: { searchParams: Sp }) {
  const org = one(searchParams.org);
  redirect(/^[0-9a-f-]{36}$/.test(org ?? '') ? `/client/purchases?org=${org}` : '/client/purchases');
}
