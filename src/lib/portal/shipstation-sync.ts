import 'server-only';
import { adminOrderGet } from '@/lib/portal/commerce/server';
import { cancelOrderInShipStation } from '@/lib/shipping/shipstation';

/** Cancel the ShipStation copy of an order that staff just cancelled. Best effort: it never blocks the cancellation. */
export async function cancelShipStationOrderById(orderId: string): Promise<void> {
  const found = await adminOrderGet(orderId);
  if (found.ok) await cancelOrderInShipStation(found.data.order.order_number).catch(() => undefined);
}
