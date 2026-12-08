'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { CopyButton } from './admin/copy-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';

/**
 * A form whose server action may return a secret that is shown ONCE (a new API key, a webhook signing key, a worker token). The secret travels only in the action's
 * response to this page: never in a URL, a cookie or the page source of a later visit. After the user navigates away it cannot be shown again.
 */
export type SecretState = { status: 'idle' } | { status: 'error'; message: string; verifyHref?: string } | { status: 'created'; secret: string; note: string };
export const IDLE: SecretState = { status: 'idle' };

function Submit({ label, quiet, className }: { label: string; quiet?: boolean; className?: string | undefined }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className ?? (quiet ? 'portal-btn-quiet' : 'portal-btn')}>
      {pending ? 'Working...' : label}
    </button>
  );
}

export function OneTimeSecretForm({ action, label, secretLabel, children, quiet = false, className = '', modal = false, buttonClassName }: {
  buttonClassName?: string;
  /** Show the new secret in a dialog that stays until the user closes it. */
  modal?: boolean;
  action: (prev: SecretState, formData: FormData) => Promise<SecretState>;
  label: string;
  secretLabel: string;
  children?: ReactNode;
  quiet?: boolean;
  className?: string;
}) {
  const [state, formAction] = useFormState(action, IDLE);
  const [dismissed, setDismissed] = useState('');
  const router = useRouter();
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Submit label={label} quiet={quiet} className={buttonClassName} />
      </div>
      {state.status === 'error' && (
        <div role="alert" className="mt-3 rounded-lg border border-[#FECDCA] bg-portal-danger-soft px-3 py-2 text-sm text-portal-danger">
          <p>{state.message}</p>
          {state.verifyHref && (
            <a href={state.verifyHref} className="mt-2 inline-block rounded-full bg-portal-accent px-3 py-1 text-xs font-semibold text-portal-sidebar transition-colors hover:bg-[#6ad0db]">
              Verify now
            </a>
          )}
        </div>
      )}
      {modal && state.status === 'created' && (
        // closing also reloads the page data, so status shown elsewhere is current
        <Dialog open={dismissed !== state.secret} onOpenChange={(open) => { if (!open) { setDismissed(state.secret); router.refresh(); } }}>
          {/* a stray click outside must not throw away a secret that cannot be shown again */}
          <DialogContent className="max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader><DialogTitle>{secretLabel}</DialogTitle><DialogDescription>{state.note}</DialogDescription></DialogHeader>
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1 break-all rounded-xl bg-slate-100 px-3 py-2.5 font-portal-mono text-xs text-portal-text" data-testid="one-time-secret">{state.secret}</p>
              <CopyButton text={state.secret} label={`Copy ${secretLabel.toLowerCase()}`} />
            </div>
          </DialogContent>
        </Dialog>
      )}
      {!modal && state.status === 'created' && (
        <div role="status" className="mt-3 rounded-lg border border-[#ABEFC6] bg-portal-success-soft p-3 text-sm text-portal-success">
          <p className="font-semibold">{secretLabel}</p>
          <p className="mt-1 break-all rounded bg-white px-2 py-1.5 font-portal-mono text-xs text-portal-text" data-testid="one-time-secret">{state.secret}</p>
          <p className="mt-2 text-xs">{state.note}</p>
        </div>
      )}
    </form>
  );
}
