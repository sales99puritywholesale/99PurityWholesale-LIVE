import { formatCents } from '@/lib/portal/billing/invoices';
import { packLabel } from '@/lib/portal/pack-label';

type Props = {
  invoice: { invoice_number: string; issued_at: string; due_at: string; order_number: string | null; currency: string; total_cents: number; paid_cents: number; status: string };
  company: string;
  lines: readonly { description: string; quantity: number; unit_price_cents: number; line_total_cents: number }[];
  howToPay: string;
  footer: string;
};

// Hidden on screen. When printing, it is the only thing on the paper, so no portal menus or internal figures are included.
const CSS = '.invoice-print{display:none}@media print{body *{visibility:hidden}.invoice-print,.invoice-print *{visibility:visible}.invoice-print{display:block;position:absolute;left:0;top:0;width:100%;padding:24px;background:#fff;color:#0B0F14}}';

/** The customer-facing invoice used by "Print / Save PDF". */
export function InvoiceDocument({ invoice, company, lines, howToPay, footer }: Props) {
  const balance = invoice.status === 'void' ? 0 : invoice.total_cents - invoice.paid_cents;
  return (
    <div className="invoice-print text-sm">
      <style>{CSS}</style>
      <div className="flex justify-between gap-6 border-b-2 border-slate-900 pb-4">
        <div><p className="text-2xl font-bold">99 Purity Wholesale</p><p className="text-slate-600">sales@99puritywholesale.com</p></div>
        <div className="text-right">
          <p className="text-xl font-bold">INVOICE{invoice.status === 'void' ? ' (VOID)' : ''}</p>
          <p className="font-semibold">{invoice.invoice_number}</p>
          <p>Issued {invoice.issued_at.slice(0, 10)}</p>
          <p>Due {invoice.due_at.slice(0, 10)}</p>
        </div>
      </div>
      <p className="mt-4"><span className="text-slate-600">Bill to:</span> <span className="font-semibold">{company}</span>{invoice.order_number ? ` · Order ${invoice.order_number}` : ''}</p>
      <table className="mt-4 w-full text-left">
        <thead><tr className="border-b border-slate-400"><th className="py-2">Item</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Unit price</th><th className="py-2 text-right">Amount</th></tr></thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} className="border-b border-slate-200"><td className="py-2 pr-3">{packLabel(l.description)}</td><td className="py-2 text-right">{l.quantity}</td><td className="py-2 text-right">{formatCents(l.unit_price_cents)}</td><td className="py-2 text-right">{formatCents(l.line_total_cents)}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto mt-3 w-64 space-y-1">
        <p className="flex justify-between"><span>Total ({invoice.currency})</span><span>{formatCents(invoice.total_cents)}</span></p>
        <p className="flex justify-between"><span>Paid</span><span>{formatCents(invoice.paid_cents)}</span></p>
        <p className="flex justify-between border-t border-slate-900 pt-1 text-base font-bold"><span>Balance due</span><span>{formatCents(balance)}</span></p>
      </div>
      {howToPay && <div className="mt-6"><p className="font-semibold">How to pay</p><p className="whitespace-pre-wrap">{howToPay}</p></div>}
      {footer && <p className="mt-4 whitespace-pre-wrap text-xs text-slate-600">{footer}</p>}
      <p className="mt-4 text-xs text-slate-600">Research use only. Not for human consumption.</p>
    </div>
  );
}
