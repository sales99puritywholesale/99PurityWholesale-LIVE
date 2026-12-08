import type { Metadata } from 'next';
import Link from 'next/link';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { apiKeysList, integrationOrdersList, webhookDeliveriesList, webhookEndpointsList } from '@/lib/portal/integrations/server';
import { WEBHOOK_EVENTS } from '@/lib/portal/integrations/keys';
import { messageFor } from '@/lib/portal/commerce/messages';
import { BookOpen, KeyRound, Package, Send, Webhook } from 'lucide-react';
import { OneTimeSecretForm } from '@/components/portal/one-time-secret';
import { dateOnly } from '@/components/portal/billing-ui';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Card, Check, Empty, Field, Header, Pill, PRIMARY, QUIET, Text, INPUT } from '@/components/portal/client/kit';
import { Select } from '@/components/portal/ui/select';
import { createEndpointAction, createKeyAction, revokeKeyAction, rotateEndpointAction, testEndpointAction, toggleEndpointAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.apiKeys.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/api-keys');
  const t = portalCopy.client.modules.apiKeys;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <NoOrganization />
      </>
    );
  }
  const [keys, hooks, deliveries, orders] = await Promise.all([apiKeysList(org.id), webhookEndpointsList(org.id), webhookDeliveriesList(org.id), integrationOrdersList(org.id)]);
  const canEdit = keys.ok && keys.data.can_edit;
  const hidden = <input type="hidden" name="organizationId" value={org.id} />;
  return (
    <div className="space-y-5">
      <Header title={t.title} description={`${t.description} Organization: ${org.name}.`} actions={<Link href="/client/docs" className={QUIET}><BookOpen aria-hidden="true" className="h-4 w-4" />API documentation</Link>} />
      <Flash sp={searchParams} stepUpNext="/client" />
      {!keys.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(keys.code)}</p>}

      <Card title="API keys" icon={KeyRound}>
        {keys.ok && keys.data.keys.length > 0 ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {keys.data.keys.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="font-semibold text-slate-900">{k.name}</span> <span className="rounded-md bg-slate-100 px-2 py-0.5 font-portal-mono text-xs text-slate-600">{k.prefix}...</span>
                  <span className="block text-xs text-slate-500">Created {dateOnly(k.created_at)}{k.last_used_at ? `, last used ${dateOnly(k.last_used_at)}` : ', never used'}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Pill tone={k.environment === 'live' ? 'warn' : 'info'}>{k.environment === 'live' ? 'Live' : 'Test'}</Pill>
                  {k.revoked_at ? <Pill tone="bad">Revoked</Pill> : canEdit ? (
                    <form action={revokeKeyAction}>{hidden}<input type="hidden" name="id" value={k.id} /><button type="submit" className={`${QUIET} hover:!border-rose-300 hover:!text-rose-600`}>Revoke</button></form>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        ) : <Empty icon={KeyRound}>No API keys yet.</Empty>}
        {canEdit ? (
          <OneTimeSecretForm action={createKeyAction} label="Create key" secretLabel="Your new API key" modal buttonClassName={PRIMARY} className="mt-4 border-t border-slate-100 pt-4">
            {hidden}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><Text name="name" required maxLength={80} placeholder="My store" /></Field>
              <Field label="Environment">
                <Select name="environment" className={INPUT} defaultValue="test">
                  <option value="test">Test (sandbox orders only)</option>
                  <option value="live" disabled={!(keys.ok && keys.data.live_available)}>{`Live${keys.ok && keys.data.live_available ? '' : ' (after go-live)'}`}</option>
                </Select>
              </Field>
            </div>
          </OneTimeSecretForm>
        ) : <p className="mt-3 text-xs text-slate-500">Only an organization owner can create or revoke keys.</p>}
      </Card>

      <Card title="Webhook endpoints" icon={Webhook} delay={0.08}>
        {hooks.ok && hooks.data.endpoints.length > 0 ? (
          <ul className="space-y-3 text-sm">
            {hooks.data.endpoints.map((e) => (
              <li key={e.id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="min-w-0"><span className="block break-all font-semibold text-slate-900">{e.url}</span><span className="text-xs text-slate-500">{e.events.join(', ')}</span></span>
                  <Pill tone={e.active ? 'good' : 'off'}>{e.active ? 'Active' : 'Paused'}</Pill>
                </div>
                <p className="mt-2 text-xs text-slate-500">{e.delivered} delivered, {e.pending} pending, {e.failed} failed</p>
                {canEdit && (
                  <div className="mt-3 flex flex-wrap items-start gap-2">
                    <form action={toggleEndpointAction}>{hidden}<input type="hidden" name="id" value={e.id} /><input type="hidden" name="active" value={e.active ? 'false' : 'true'} /><button type="submit" className={QUIET}>{e.active ? 'Pause' : 'Resume'}</button></form>
                    <form action={testEndpointAction}>{hidden}<input type="hidden" name="id" value={e.id} /><button type="submit" className={QUIET}><Send aria-hidden="true" className="h-4 w-4" />Send test event</button></form>
                    <OneTimeSecretForm action={rotateEndpointAction} label="Rotate signing key" secretLabel="Your new signing key" modal buttonClassName={QUIET} className="-mt-3">{hidden}<input type="hidden" name="id" value={e.id} /></OneTimeSecretForm>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : <Empty icon={Webhook}>No webhook endpoints yet.</Empty>}
        {canEdit && (
          <OneTimeSecretForm action={createEndpointAction} label="Add endpoint" secretLabel="Your signing key" modal buttonClassName={PRIMARY} className="mt-4 border-t border-slate-100 pt-4">
            {hidden}
            <Field label="HTTPS URL (public domain name, port 443)"><Text name="url" type="url" required maxLength={300} placeholder="https://example.com/webhooks/99purity" /></Field>
            <fieldset className="mt-3 flex flex-wrap gap-5">
              <legend className="mb-2 text-xs font-semibold text-slate-600">Events</legend>
              {WEBHOOK_EVENTS.map((ev) => <Check key={ev} name="events" value={ev} defaultChecked={ev !== 'ping'}>{ev}</Check>)}
            </fieldset>
          </OneTimeSecretForm>
        )}
      </Card>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="Recent deliveries" icon={Send} delay={0.1}>
          {deliveries.ok && deliveries.data.deliveries.length > 0 ? (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto text-sm">
              {deliveries.data.deliveries.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0"><span className="block font-semibold text-slate-900">{d.event_type}</span><span className="block break-all text-xs text-slate-500">{d.url}, {d.attempts} attempt{d.attempts === 1 ? '' : 's'}{d.last_http_status ? `, HTTP ${d.last_http_status}` : ''}{d.last_error ? `, ${d.last_error}` : ''}</span></span>
                  <Pill tone={d.status === 'delivered' ? 'good' : d.status === 'failed' ? 'bad' : 'warn'}>{d.status === 'delivered' ? 'Delivered' : d.status === 'failed' ? 'Failed' : 'Pending'}</Pill>
                </li>
              ))}
            </ul>
          ) : <Empty icon={Send}>No deliveries yet.</Empty>}
        </Card>

        <Card title="Orders received through the API" icon={Package} delay={0.12}>
          {orders.ok && orders.data.orders.length > 0 ? (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto text-sm">
              {orders.data.orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0"><span className="font-semibold text-slate-900">{o.order_number}</span> <span className="text-xs text-slate-500">{o.external_ref}</span><span className="block text-xs text-slate-500">{o.lines.map((l) => `${l.quantity} x ${l.sku}`).join(', ')}, {dateOnly(o.created_at)}</span></span>
                  <span className="inline-flex shrink-0 gap-2"><Pill tone={o.sandbox ? 'info' : 'warn'}>{o.sandbox ? 'Sandbox' : 'Live'}</Pill><Pill tone="off">{o.status}</Pill></span>
                </li>
              ))}
            </ul>
          ) : <Empty icon={Package}>No orders yet. Send a test order with a test key to complete your fulfillment setup.</Empty>}
        </Card>
      </div>
    </div>
  );
}
