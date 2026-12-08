'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/lib/portal/utils';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';

/** A button that opens a dialog holding any content (usually a server-action form). The dialog closes by itself when an action finishes (the page comes back with ?ok= or ?e=). */
export function DialogButton({ label, title, description, className, icon, disabled, children }: { disabled?: boolean; label: ReactNode; title: string; description?: string; className?: string; icon?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const sp = useSearchParams();
  const flag = `${sp?.get('ok') ?? ''}${sp?.get('e') ?? ''}`;
  useEffect(() => { if (flag) setOpen(false); }, [flag]);
  return (
    <>
      <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={cn('inline-flex items-center gap-2', className)}>{icon}{label}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{title}</DialogTitle>{description && <DialogDescription>{description}</DialogDescription>}</DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    </>
  );
}
