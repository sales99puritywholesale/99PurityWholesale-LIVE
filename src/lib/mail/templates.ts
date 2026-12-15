/**
 * Pure module (no server imports): the platform's e-mail layout and the application e-mails. Every value that came from a person (company, notes, staff remarks) is HTML-escaped,
 * so nothing typed into a form can inject markup or links. Each template returns a subject, an HTML body (table layout, inline styles, works in Gmail and Outlook) and a plain-text body.
 */
export type MailContent = { readonly subject: string; readonly html: string; readonly text: string };

export const esc = (v: unknown): string =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/** One line of plain text: line breaks and control characters removed (used in subjects). */
const oneLine = (v: unknown, max = 120): string => String(v ?? '').replace(/[\r\n\t\u0000-\u001f]+/g, ' ').trim().slice(0, max);
/** Only absolute http(s) addresses are ever placed in a link. */
const safeUrl = (u: string): string => (/^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '');

type Row = readonly [label: string, value: string];
/** One ordered product, ready to print. */
export type MailLine = { name: string; pack: string; quantity: number; unit: string; total: string; image?: string | undefined };
/** Everything about one order that a buyer's e-mail shows. Every amount and date is already formatted. */
export type MailOrder = {
  number: string; date: string; invoice?: string | undefined; status?: { label: string; tone: 'wait' | 'ok' | 'off' } | undefined; method: string;
  lines: readonly MailLine[]; subtotal: string; shippingFee?: string | undefined; total: string; paid?: string | undefined; balance?: string | undefined;
  billing: string; billingNote?: string | undefined; shipping: string; from: string;
};
type Layout = { preheader: string; title: string; intro: string; order?: MailOrder | undefined; rows?: readonly Row[]; paragraphs?: readonly string[]; button?: { label: string; url: string }; footnote?: string };

/**
 * Colours are inline for programs that drop style blocks (light look). The classes carry the dark look for programs that honour it
 * (Apple Mail, iOS Mail, Outlook); [data-ogsc] and [data-ogsb] are Outlook's own dark-mode hooks.
 */
const DARK: readonly (readonly [selector: string, style: string])[] = [
  ['.m-bg', 'background:#0E1217!important'], ['.m-card', 'background:#171D25!important;border-color:#2A323D!important'], ['.m-panel', 'background:#1F2731!important;border-color:#2A323D!important'],
  ['.m-title', 'color:#F5F7FA!important'], ['.m-text', 'color:#C9D1DB!important'], ['.m-muted', 'color:#9AA5B4!important'], ['.m-brand', 'color:#6FD3DD!important'], ['.m-line', 'border-color:#2A323D!important'],
  ['.m-wait', 'background:#3A2E10!important;color:#FFD57A!important'], ['.m-ok', 'background:#10331F!important;color:#7EE2A8!important'], ['.m-off', 'background:#2A323D!important;color:#C9D1DB!important'],
];
const STYLE = `:root{color-scheme:light dark;supported-color-schemes:light dark}
@media only screen and (max-width:520px){.m-stack{display:block!important;width:100%!important;padding:0 0 12px!important}.m-pad{padding:22px 18px!important}.m-hide{display:none!important}}
@media (prefers-color-scheme:dark){${DARK.map(([s, c]) => `${s}{${c}}`).join('')}}
${DARK.map(([s, c]) => `[data-ogsc] ${s},[data-ogsb] ${s}{${c}}`).join('')}`;

const TONE = { wait: 'background:#FFF3D6;color:#8A5A00', ok: 'background:#DCF5E6;color:#11673A', off: 'background:#EDF0F5;color:#475467' } as const;
const FONT = 'font-family:Arial,Helvetica,sans-serif;';
const label = (t: string) => `<div class="m-muted" style="font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:#667085;margin:0 0 4px;">${esc(t)}</div>`;
const value = (t: string) => `<div class="m-title" style="font-size:14px;line-height:1.55;color:#0B0F14;white-space:pre-line;">${esc(t)}</div>`;

function orderHtml(o: MailOrder): string {
  const cell = (k: string, v: string) => `<td class="m-stack" width="50%" style="padding:0 8px 12px 0;vertical-align:top;">${label(k)}${v}</td>`;
  const badge = o.status ? `<span class="m-${o.status.tone}" style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:bold;${TONE[o.status.tone]};">${esc(o.status.label)}</span>` : '';
  const meta = [cell('Order number', value(o.number)), cell('Order date', value(o.date)), badge ? cell('Payment status', badge) : '', cell('Payment method', value(o.method)), o.invoice ? cell('Invoice', value(o.invoice)) : ''].filter(Boolean);
  const pairs = Array.from({ length: Math.ceil(meta.length / 2) }, (_, n) => `<tr>${meta[n * 2]}${meta[n * 2 + 1] ?? '<td class="m-hide" width="50%">&nbsp;</td>'}</tr>`).join('');
  const lines = o.lines.map((i) => {
    const src = i.image ? safeUrl(i.image) : '';
    const photo = src ? `<img src="${esc(src)}" alt="${esc(i.name)}" width="64" height="64" style="display:block;width:64px;height:64px;border-radius:12px;border:0;">` : '<div class="m-panel" style="width:64px;height:64px;border-radius:12px;background:#F3F5FA;"></div>';
    return `<tr><td class="m-line" width="76" style="padding:12px 12px 12px 0;border-bottom:1px solid #E6EAF1;vertical-align:top;">${photo}</td>
<td class="m-line" style="padding:12px 8px 12px 0;border-bottom:1px solid #E6EAF1;vertical-align:top;"><div class="m-title" style="font-size:14px;font-weight:bold;line-height:1.4;color:#0B0F14;">${esc(i.name)}</div><div class="m-muted" style="font-size:12px;line-height:1.5;color:#667085;">${esc(i.pack)}</div><div class="m-text" style="font-size:13px;line-height:1.7;color:#344054;">Qty ${esc(i.quantity)} &times; ${esc(i.unit)}</div></td>
<td class="m-line m-title" align="right" style="padding:12px 0;border-bottom:1px solid #E6EAF1;vertical-align:top;font-size:14px;font-weight:bold;color:#0B0F14;white-space:nowrap;">${esc(i.total)}</td></tr>`;
  }).join('');
  const sum = (k: string, v: string, strong = false) => `<tr><td align="right" class="${strong ? 'm-title' : 'm-muted'}" style="padding:4px 16px 4px 0;font-size:${strong ? 16 : 13}px;${strong ? 'font-weight:bold;color:#0B0F14' : 'color:#667085'};">${esc(k)}</td><td align="right" class="${strong ? 'm-title' : 'm-text'}" style="padding:4px 0;font-size:${strong ? 16 : 13}px;${strong ? 'font-weight:bold;color:#0B0F14' : 'color:#344054'};white-space:nowrap;">${esc(v)}</td></tr>`;
  const address = (k: string, v: string, note = '') => `<td class="m-stack" width="50%" style="padding:0 6px;vertical-align:top;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="m-panel" style="background:#F8F9FC;border:1px solid #E6EAF1;border-radius:12px;padding:14px;${FONT}">${label(k)}${value(v)}${note ? `<div class="m-muted" style="font-size:12px;color:#667085;margin-top:6px;">${esc(note)}</div>` : ''}</td></tr></table></td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;"><tr><td class="m-panel" style="background:#F8F9FC;border:1px solid #E6EAF1;border-radius:12px;padding:16px 16px 4px;${FONT}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${pairs}</table></td></tr></table>
<div class="m-title" style="font-size:15px;font-weight:bold;color:#0B0F14;margin:0 0 4px;">Items ordered</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px;">${lines}</table>
<table role="presentation" align="right" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">${sum('Subtotal', o.subtotal)}${o.shippingFee ? sum('Shipping', o.shippingFee) : ''}${sum('Order total', o.total, true)}${o.paid ? sum('Paid', o.paid) : ''}${o.balance ? sum('Balance due', o.balance, true) : ''}</table>
<div style="clear:both;font-size:0;line-height:0;">&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;"><tr><td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>${address('Billing address', o.billing, o.billingNote)}${address('Shipping address', o.shipping)}</tr></table></td></tr></table>
<p class="m-muted" style="margin:0 0 16px;font-size:12px;line-height:1.6;color:#667085;white-space:pre-line;">Sold by ${esc(o.from.split('\n').join(', '))}</p>`;
}

function orderText(o: MailOrder): string[] {
  return [
    `Order number: ${o.number}`, `Order date: ${o.date}`, ...(o.status ? [`Payment status: ${o.status.label}`] : []), `Payment method: ${o.method}`, ...(o.invoice ? [`Invoice: ${o.invoice}`] : []), '',
    'Items ordered:', ...o.lines.map((i) => `- ${i.name} (${i.pack}): ${i.quantity} x ${i.unit} = ${i.total}`), '',
    `Subtotal: ${o.subtotal}`, ...(o.shippingFee ? [`Shipping: ${o.shippingFee}`] : []), `Order total: ${o.total}`, ...(o.paid ? [`Paid: ${o.paid}`] : []), ...(o.balance ? [`Balance due: ${o.balance}`] : []), '',
    'Billing address:', o.billing, ...(o.billingNote ? [`(${o.billingNote})`] : []), '', 'Shipping address:', o.shipping, '', `Sold by ${o.from.split('\n').join(', ')}`, '',
  ];
}

function layout(l: Layout): { html: string; text: string } {
  const url = l.button ? safeUrl(l.button.url) : '';
  const rows = (l.rows ?? []).filter(([, v]) => String(v ?? '').trim() !== '');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(l.title)}</title><style>${STYLE}</style></head>
<body class="m-bg" style="margin:0;padding:0;background:#F3F5FA;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(l.preheader)}</div>
<table role="presentation" class="m-bg" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5FA;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
<tr><td align="center" style="padding:0 0 20px;${FONT}"><div class="m-brand" style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#0B6F7B;font-weight:bold;">Wholesale Portal</div><div class="m-title" style="font-size:26px;font-weight:bold;color:#0B0F14;margin-top:6px;">99 Purity Wholesale</div></td></tr>
<tr><td class="m-card m-pad" style="background:#FFFFFF;border:1px solid #E6EAF1;border-radius:16px;padding:32px;${FONT}">
<h1 class="m-title" style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#0B0F14;">${esc(l.title)}</h1>
<p class="m-text" style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#344054;">${esc(l.intro)}</p>
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="m-line" style="margin:0 0 16px;border-top:1px solid #E6EAF1;">${rows.map(([k, v]) => `<tr><td class="m-line m-muted" style="padding:9px 12px 9px 0;border-bottom:1px solid #E6EAF1;font-size:13px;color:#667085;width:38%;vertical-align:top;">${esc(k)}</td><td class="m-line m-title" style="padding:9px 0;border-bottom:1px solid #E6EAF1;font-size:14px;color:#0B0F14;vertical-align:top;white-space:pre-wrap;">${esc(v)}</td></tr>`).join('')}</table>` : ''}
${(l.paragraphs ?? []).map((p) => `<p class="m-text" style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#344054;">${esc(p)}</p>`).join('')}
${url ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px;"><tr><td align="center" bgcolor="#4FC3D0" style="border-radius:999px;"><a href="${esc(url)}" style="display:inline-block;padding:14px 32px;${FONT}font-size:15px;font-weight:bold;color:#0B0F14;text-decoration:none;border-radius:999px;">${esc(l.button!.label)}</a></td></tr></table>` : ''}
${l.order ? orderHtml(l.order) : ''}
${l.footnote ? `<p class="m-muted" style="margin:0;font-size:13px;line-height:1.6;color:#667085;">${esc(l.footnote)}</p>` : ''}
</td></tr>
<tr><td class="m-muted" align="center" style="padding:20px 8px 0;${FONT}font-size:12px;line-height:1.6;color:#667085;">99 Purity Wholesale &middot; Research use only &middot; Not for human consumption<br>Questions? Reply to this email or write to sales@99puritywholesale.com</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    l.title, '', l.intro, '',
    ...rows.map(([k, v]) => `${k}: ${v}`), ...(rows.length ? [''] : []),
    ...(l.paragraphs ?? []).flatMap((p) => [p, '']),
    ...(url ? [`${l.button!.label}: ${url}`, ''] : []),
    ...(l.order ? orderText(l.order) : []),
    ...(l.footnote ? [l.footnote, ''] : []),
    '99 Purity Wholesale - Research use only - Not for human consumption',
  ].join('\n');
  return { html, text };
}

export type ApplicationMailData = {
  company: string; contactName: string; contactEmail: string; phone?: string; website?: string; businessType?: string; state?: string; monthlyVolume?: string; products?: string; notes?: string;
};

/** To the team: a new application is waiting. */
export function applicationReceivedTeam(d: ApplicationMailData, adminUrl: string): MailContent {
  const l = layout({
    preheader: `New wholesale application from ${oneLine(d.company, 60)}`,
    title: 'New wholesale application',
    intro: 'A new application is waiting for review in the operations portal.',
    rows: [['Company', d.company], ['Contact', d.contactName], ['Email', d.contactEmail], ['Phone', d.phone ?? ''], ['Website', d.website ?? ''], ['Business type', d.businessType ?? ''], ['State', d.state ?? ''],
      ['Monthly volume', d.monthlyVolume ?? ''], ['Products of interest', d.products ?? ''], ['Notes', d.notes ?? '']],
    button: { label: 'Review application', url: adminUrl },
  });
  return { subject: `New wholesale application: ${oneLine(d.company, 80)}`, ...l };
}

/** To the applicant: we got it. */
export function applicationReceivedApplicant(d: { contactName: string; company: string }): MailContent {
  const l = layout({
    preheader: 'We received your wholesale application.',
    title: 'We received your application',
    intro: `Hello ${oneLine(d.contactName, 80)}, thank you for applying for a wholesale account for ${oneLine(d.company, 100)}.`,
    paragraphs: ['Our team reviews every application before an account is opened. We will email you as soon as it has been reviewed. You do not need to do anything else.'],
    footnote: 'If you did not send this application, please reply to this email.',
  });
  return { subject: 'We received your wholesale application', ...l };
}

/** To the applicant: approved. */
export function applicationApproved(d: { contactName: string; company: string; note?: string }, loginUrl: string): MailContent {
  const l = layout({
    preheader: 'Your wholesale account has been approved.',
    title: 'Your wholesale account is approved',
    intro: `Hello ${oneLine(d.contactName, 80)}, good news: the application for ${oneLine(d.company, 100)} has been approved and your account is open.`,
    paragraphs: [...(d.note ? [`Note from our team: ${oneLine(d.note, 300)}`] : []), 'Sign in with the email address and password you created. You will see the catalog, your pricing and the fulfillment setup steps.'],
    button: { label: 'Sign in to the portal', url: loginUrl },
  });
  return { subject: 'Your 99 Purity Wholesale account is approved', ...l };
}

/** To the applicant: not approved. */
export function applicationRejected(d: { contactName: string; company: string; note?: string }): MailContent {
  const l = layout({
    preheader: 'An update on your wholesale application.',
    title: 'An update on your application',
    intro: `Hello ${oneLine(d.contactName, 80)}, thank you for your interest in a wholesale account for ${oneLine(d.company, 100)}.`,
    paragraphs: ['After review, we are not able to open an account at this time.', ...(d.note ? [`Note from our team: ${oneLine(d.note, 300)}`] : []), 'If you would like to know more, or have new information to share, reply to this email and we will be glad to take another look.'],
  });
  return { subject: 'An update on your wholesale application', ...l };
}

/** To the customer: a new invoice, or a reminder about an unpaid one. */
export function invoiceNotice(d: { kind: 'issued' | 'reminder'; company: string; number: string; total: string; balance: string; due: string; overdue: boolean; zelle?: string }, url: string, order?: MailOrder): MailContent {
  const reminder = d.kind === 'reminder';
  const title = reminder ? (d.overdue ? 'Your invoice is overdue' : 'Payment reminder') : 'You have a new invoice';
  const l = layout({
    preheader: `Invoice ${oneLine(d.number, 40)}: ${d.balance} due ${d.due}.`,
    title,
    intro: reminder ? `This is a reminder that invoice ${oneLine(d.number, 40)} for ${oneLine(d.company, 100)} has a balance to pay.` : `A new invoice has been issued to ${oneLine(d.company, 100)}.`,
    rows: [['Invoice', d.number], ['Invoice total', d.total], ['Balance due', d.balance], ['Due date', d.due], ...(d.zelle ? [['Pay by Zelle to', d.zelle], ['Zelle memo', order?.number ?? d.number]] as Row[] : [])],
    order,
    paragraphs: [d.zelle ? `Send ${d.balance} by Zelle to ${d.zelle} and write ${order?.number ?? d.number} in the memo. After you send payment, report it on the invoice page.` : 'Sign in to see the invoice and how to pay. After you send payment, report it on the same page.'],
    button: { label: 'View invoice', url },
    footnote: reminder ? 'If you have already paid, report the payment on the invoice page or reply to this email.' : '',
  });
  return { subject: `${reminder ? 'Reminder: invoice' : 'Invoice'} ${oneLine(d.number, 40)} from 99 Purity Wholesale`, ...l };
}

type Notice = Layout & { subject: string };
const notice = ({ subject, ...l }: Notice): MailContent => ({ subject: oneLine(subject, 150), ...layout(l) });
const view = (label: string, url: string) => ({ button: { label, url } });

// ---- orders
export const orderPlacedCustomer = (d: { company: string; number: string; total: string }, url: string, order?: MailOrder) =>
  notice({ subject: `We received your order ${d.number}`, preheader: `Order ${d.number} received.`, title: 'We received your order', intro: `Thank you. We received an order for ${oneLine(d.company, 100)}.`,
    rows: order ? [] : [['Order', d.number], ['Total', d.total]], order, paragraphs: ['The invoice is sent in a separate email. We will let you know as your order moves forward.'], ...view('View order', url) });
export const orderPlacedTeam = (d: { company: string; number: string; total: string; contact?: string }, url: string, order?: MailOrder) =>
  notice({ subject: `New order ${d.number} from ${d.company}: ${d.total}`, preheader: `${d.company} placed order ${d.number} for ${d.total}.`, title: 'New order', intro: 'A customer placed an order. The details are below.',
    rows: [['Company', d.company], ['Customer', d.contact ?? ''], ['Order', d.number], ['Total', d.total]], order, ...view('Open order', url) });
const ORDER_COPY = {
  confirmed: ['Your order is confirmed', 'We confirmed your order.'],
  processing: ['Your order is being prepared', 'We are preparing your order.'],
  shipped: ['Your order has shipped', 'Your order is on its way.'],
  delivered: ['Your order was delivered', 'Your order is marked as delivered.'],
  cancelled: ['Your order was cancelled', 'Your order was cancelled. If you did not expect this, reply to this email.'],
} as const;
export type OrderMailStatus = keyof typeof ORDER_COPY;
export const orderStatusCustomer = (d: { number: string; status: OrderMailStatus }, url: string, order?: MailOrder) =>
  notice({ subject: `${ORDER_COPY[d.status][0]}: ${d.number}`, preheader: ORDER_COPY[d.status][1], title: ORDER_COPY[d.status][0], intro: ORDER_COPY[d.status][1], rows: order ? [] : [['Order', d.number]], order, ...view('View order', url) });

// ---- billing
export const paymentReportedTeam = (d: { company: string; number: string; amount: string; contact?: string }, url: string, order?: MailOrder) =>
  notice({ subject: `Payment to review: ${d.number} from ${d.company}`, preheader: `${d.company} reported a payment of ${d.amount}.`, title: 'A payment needs review', intro: 'A customer says they sent a payment. Check your bank before confirming it.',
    rows: [['Company', d.company], ['Customer', d.contact ?? ''], ['Invoice', d.number], ['Amount reported', d.amount]], order, ...view('Review payment', url) });
export const paymentReportedCustomer = (d: { number: string; amount: string }, url: string, order?: MailOrder) =>
  notice({ subject: `We are checking your payment for ${d.number}`, preheader: 'Your payment report was received.', title: 'We received your payment report',
    intro: 'Thank you. We will check that the money has arrived and email you once it is confirmed. The invoice stays open until then.',
    rows: [['Invoice', d.number], ['Amount reported', d.amount]], order, ...view('View invoice', url) });
/** To the buyer right after checkout: what to pay, where to send it, and what was ordered. */
export const zellePaymentCustomer = (d: { order: string; amount: string; zelle: string; details: MailOrder }, url: string) =>
  notice({ subject: `Order ${d.order} confirmation: complete your Zelle payment`, preheader: `Send ${d.amount} by Zelle to ${d.zelle}.`, title: 'Order received: complete your payment via Zelle',
    intro: `Thank you for your order. To finalize it, send exactly ${d.amount} by Zelle to ${d.zelle}, and write your order number ${d.order} in the Zelle memo.`,
    rows: [['Send to (Zelle)', d.zelle], ['Amount', d.amount], ['Memo', d.order]], order: d.details,
    paragraphs: ['We confirm your payment once it arrives and email you the confirmation.'], ...view('View order', url),
    footnote: 'If you have already paid, you can ignore this payment instruction.' });
export const paymentReceivedCustomer = (d: { number: string; amount: string; balance: string }, url: string, order?: MailOrder) =>
  notice({ subject: `Payment received for invoice ${d.number}`, preheader: `We received ${d.amount}.`, title: 'We received your payment', intro: 'Thank you. Your payment has been applied to your invoice.',
    rows: [['Invoice', d.number], ['Amount received', d.amount], ['Balance remaining', d.balance]], order, ...view('View invoice', url) });
export const paymentRejectedCustomer = (d: { number: string; amount: string }, url: string) =>
  notice({ subject: `We could not confirm your payment for ${d.number}`, preheader: 'Please check the payment you reported.', title: 'We could not confirm your payment',
    intro: 'We were not able to match the payment you reported. The invoice is still open.', rows: [['Invoice', d.number], ['Amount reported', d.amount]],
    paragraphs: ['Please check the details with your bank, then report it again or reply to this email.'], ...view('View invoice', url) });
export const invoiceVoidedCustomer = (d: { number: string; reason: string }, url: string) =>
  notice({ subject: `Invoice ${d.number} was cancelled`, preheader: 'Nothing is due on this invoice.', title: 'Invoice cancelled', intro: 'This invoice was voided. Nothing is due on it.',
    rows: [['Invoice', d.number], ['Reason', d.reason]], ...view('View invoice', url) });

// ---- fulfillment
export const stepSubmittedTeam = (d: { company: string; step: string }, url: string) =>
  notice({ subject: `Setup step to review: ${d.company}`, preheader: d.step, title: 'A setup step needs review', intro: 'A customer submitted a fulfillment setup step.',
    rows: [['Company', d.company], ['Step', d.step]], ...view('Review step', url) });
export const stepReviewedCustomer = (d: { step: string; approved: boolean; reason?: string | undefined; instructions?: string | undefined }, url: string) =>
  notice({ subject: d.approved ? `Setup step approved: ${d.step}` : `Changes needed: ${d.step}`, preheader: d.step, title: d.approved ? 'Setup step approved' : 'A setup step needs changes',
    intro: d.approved ? 'We approved a step of your fulfillment setup.' : 'We need a change before we can approve this step.',
    rows: [['Step', d.step], ['Reason', d.reason ?? ''], ['What to do', d.instructions ?? '']], ...view('Open setup', url) });
export const agreementReadyCustomer = (d: { company: string }, url: string) =>
  notice({ subject: 'Your fulfillment agreement is ready to sign', preheader: 'Please review and sign.', title: 'Your agreement is ready', intro: `The fulfillment agreement for ${oneLine(d.company, 100)} is ready for you to review and sign.`, ...view('Review agreement', url) });
export const agreementSignedTeam = (d: { company: string; signer: string }, url: string) =>
  notice({ subject: `Agreement signed: ${d.company}`, preheader: 'An agreement was signed.', title: 'Agreement signed', intro: 'A customer signed the fulfillment agreement.', rows: [['Company', d.company], ['Signed by', d.signer]], ...view('Open setup', url) });
export const goLiveCustomer = (d: { company: string }, url: string) =>
  notice({ subject: 'Your fulfillment account is live', preheader: 'Setup is complete.', title: 'You are live', intro: `Fulfillment setup for ${oneLine(d.company, 100)} is complete and your account is live.`, ...view('Open your portal', url) });
const FO_COPY = {
  queued: ['Your fulfillment order was accepted', 'We accepted your order and will prepare it.'],
  shipped: ['Your fulfillment order has shipped', 'Your order is on its way.'],
  delivered: ['Your fulfillment order was delivered', 'Your order is marked as delivered.'],
  cancelled: ['Your fulfillment order was cancelled', 'This order was cancelled.'],
} as const;
export type FoMailStatus = keyof typeof FO_COPY;
export const fulfillmentStatusCustomer = (d: { number: string; status: FoMailStatus; carrier?: string | undefined; tracking?: string | undefined; reason?: string | undefined }, url: string) =>
  notice({ subject: `${FO_COPY[d.status][0]}: ${d.number}`, preheader: FO_COPY[d.status][1], title: FO_COPY[d.status][0], intro: FO_COPY[d.status][1],
    rows: [['Order', d.number], ['Carrier', d.carrier ?? ''], ['Tracking number', d.tracking ?? ''], ['Reason', d.reason ?? '']], ...view('View order', url) });
export const fulfillmentCancelledTeam = (d: { company: string; number: string }, url: string) =>
  notice({ subject: `Customer cancelled ${d.number}`, preheader: d.company, title: 'Fulfillment order cancelled', intro: 'A customer cancelled a fulfillment order. Do not pick or ship it.', rows: [['Company', d.company], ['Order', d.number]], ...view('Open order', url) });

// ---- accounts
export const memberAddedCustomer = (d: { company: string }, url: string) =>
  notice({ subject: `You have access to ${d.company}`, preheader: 'Your portal access is ready.', title: 'You were added to an account', intro: `You now have access to ${oneLine(d.company, 100)} in the 99 Purity Wholesale portal.`, ...view('Sign in', url) });

export const staffAddedMember = (d: { role: string }, url: string) =>
  notice({ subject: 'You now have staff access', preheader: 'Your staff access is ready.', title: 'You were added to the team', intro: 'You now have staff access to the 99 Purity Wholesale operations portal. If you did not expect this, tell an administrator.', rows: [['Role', d.role]], ...view('Sign in', url) });
export const staffAddedTeam = (d: { email: string; role: string }, url: string) =>
  notice({ subject: `Staff access given to ${d.email}`, preheader: d.role, title: 'A staff member was added', intro: 'Staff access was given to an account. If this was not expected, disable it on the staff page.', rows: [['E-mail', d.email], ['Role', d.role]], ...view('Open staff', url) });
export const organizationStatusCustomer = (d: { company: string; active: boolean }, url: string) =>
  notice({ subject: d.active ? `${d.company}: your account is active` : `${d.company}: your account is on hold`, preheader: d.active ? 'Your account is active.' : 'Your account is on hold.',
    title: d.active ? 'Your account is active' : 'Your account is on hold',
    intro: d.active ? `The account for ${oneLine(d.company, 100)} is active again.` : `The account for ${oneLine(d.company, 100)} is not active at the moment. Reply to this email if you have a question.`, ...view('Open your portal', url) });

// ---- inventory
export const inboundAnnouncedTeam = (d: { company: string; reference: string; units: string }, url: string) =>
  notice({ subject: `Inbound shipment announced by ${d.company}`, preheader: d.reference, title: 'An inbound shipment is on the way', intro: 'A customer announced a shipment to the warehouse.',
    rows: [['Company', d.company], ['Reference', d.reference], ['Units expected', d.units]], ...view('Open inventory', url) });
export const inboundCancelledTeam = (d: { company: string }, url: string) =>
  notice({ subject: `Inbound shipment cancelled by ${d.company}`, preheader: d.company, title: 'An announced shipment was cancelled', intro: 'A customer cancelled a shipment they had announced. Do not expect it at the warehouse.', rows: [['Company', d.company]], ...view('Open inventory', url) });
export const inboundReceivedCustomer = (d: { reference: string; units: string }, url: string) =>
  notice({ subject: `We received your shipment ${d.reference}`, preheader: `${d.units} units received.`, title: 'Your shipment arrived', intro: 'We received your inbound shipment and added it to your stock. Compare the units with what you sent.',
    rows: [['Reference', d.reference], ['Units received', d.units]], ...view('View stock', url) });
export const stockAdjustedCustomer = (d: { sku: string; lot: string; change: string }, url: string) =>
  notice({ subject: `Stock correction: ${d.sku}`, preheader: `${d.change} units.`, title: 'Your stock was corrected', intro: 'We made a correction to your stock at our warehouse. Reply to this email if you have a question about it.',
    rows: [['SKU', d.sku], ['Lot', d.lot], ['Change', `${d.change} units`]], ...view('View stock', url) });

// ---- certificates
export const certificatePublishedCustomer = (d: { title: string }, url: string) =>
  notice({ subject: `Certificate of analysis available: ${d.title}`, preheader: 'You can download it from your portal.', title: 'A certificate is available', intro: 'A new certificate of analysis was added to your portal.',
    rows: [['Certificate', d.title]], ...view('View certificates', url) });
export const certificateWithdrawnCustomer = (d: { title: string; reason: string }, url: string) =>
  notice({ subject: `Certificate withdrawn: ${d.title}`, preheader: 'Please do not rely on this certificate.', title: 'A certificate was withdrawn', intro: 'We withdrew a certificate of analysis. Please do not rely on the earlier copy.',
    rows: [['Certificate', d.title], ['Reason', d.reason]], ...view('View certificates', url) });

// ---- integrations (security notices)
export const apiKeyCreatedNotice = (d: { company: string; name: string; environment: string }, url: string) =>
  notice({ subject: `New ${d.environment} API key for ${d.company}`, preheader: d.name, title: 'A new API key was created', intro: 'A new API key was created. If you did not expect this, revoke it straight away and reply to this email.',
    rows: [['Company', d.company], ['Key name', d.name], ['Environment', d.environment]], ...view('Review API keys', url) });
export const apiKeyRevokedCustomer = (d: { name: string; prefix: string }, url: string) =>
  notice({ subject: `Your API key "${d.name}" was revoked`, preheader: 'It no longer works.', title: 'An API key was revoked', intro: 'Our team revoked one of your API keys. Anything still using it will stop working. Reply to this email if you have a question.',
    rows: [['Key name', d.name], ['Starts with', d.prefix]], ...view('Manage API keys', url) });

export const webhookSwitchedCustomer = (d: { url: string; active: boolean }, url: string) =>
  notice({ subject: d.active ? 'Your webhook endpoint was switched back on' : 'Your webhook endpoint was switched off', preheader: d.url,
    title: d.active ? 'Webhook switched on' : 'Webhook switched off',
    intro: d.active ? 'Our team switched your webhook endpoint back on. Deliveries will resume.' : 'Our team switched off one of your webhook endpoints, so it is not receiving events. Reply to this email if you have a question.',
    rows: [['Endpoint', d.url]], ...view('View webhooks', url) });

// ---- wording edited by staff on the Notifications screen
export const fillPlaceholders = (text: string, vars: Readonly<Record<string, string>>): string => text.replace(/\{\{([^}]*)\}\}/g, (_m, k: string) => (Object.hasOwn(vars, k) ? vars[k]! : ''));

export function editedNotice(t: { subject: string; body: string }, vars: Readonly<Record<string, string>>, button: { label: string; url: string }, rows: readonly (readonly [string, string])[] = [], order?: MailOrder): MailContent {
  const subject = oneLine(fillPlaceholders(t.subject, vars), 150);
  const [intro = '', ...paragraphs] = fillPlaceholders(t.body, vars).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return notice({ subject, preheader: intro, title: subject, intro, paragraphs, rows, order, button });
}

export const commissionPayoutCustomer = (d: { amount: string }, url: string) =>
  notice({ subject: `Commission payout of ${d.amount} recorded`, preheader: 'See your statement in the portal.', title: 'A commission payout was recorded', intro: 'A commission payout was recorded for your organization.',
    rows: [['Amount', d.amount]], ...view('View statement', url) });

export const catalogUpdatedCustomer = (d: { company: string }, url: string) =>
  notice({ subject: 'Your product catalog was updated', preheader: 'See what is available to you.', title: 'Your catalog was updated', intro: `We updated the products or pricing available to ${oneLine(d.company, 100)}.`,
    paragraphs: ['Sign in to see your current catalog and prices.'], ...view('View catalog', url) });

export const memberChangedCustomer = (d: { company: string; change: 'owner' | 'member' | 'removed' }, url: string) =>
  notice({
    subject: d.change === 'removed' ? `Your access to ${d.company} was removed` : `Your role at ${d.company} changed`,
    preheader: 'A change to your portal access.', title: d.change === 'removed' ? 'Your access was removed' : 'Your role changed',
    intro: d.change === 'removed' ? `You no longer have access to ${oneLine(d.company, 100)} in the 99 Purity Wholesale portal.` : `You are now ${d.change === 'owner' ? 'an owner' : 'a member'} of ${oneLine(d.company, 100)}.`,
    paragraphs: ['If you did not expect this, reply to this email.'], ...(d.change === 'removed' ? {} : view('Sign in', url)) });

export const testMail = (d: { from: string }) =>
  notice({ subject: 'Test e-mail from your portal', preheader: 'Sending works.', title: 'E-mail is working', intro: 'This is a test sent from the Settings screen of the operations portal.', rows: [['Sent from', d.from]] });

export const referralEnrolledCustomer = (d: { company: string; code: string; rate: string; hold: number }, url: string) =>
  notice({ subject: `Your referral code is ${d.code}`, preheader: 'Your organization can now earn referral commission.', title: 'You can now earn referral commission',
    intro: `${oneLine(d.company, 100)} is enrolled in referral commission.`, rows: [['Referral code', d.code], ['Rate', `${d.rate} of wholesale value`], ['Payable', `${d.hold} days after the invoice is paid`]],
    paragraphs: ['Share your code with labs you refer. They give it to us when they apply.'], ...view('View commissions', url) });

export const reportSummaryStaff = (d: { period: string; sales: string; orders: string; cancelled: string; commission: string }, url: string) =>
  notice({ subject: `Sales summary, ${d.period}`, preheader: `Sales ${d.sales}, ${d.orders} orders.`, title: 'Sales summary', intro: `Figures for ${d.period}.`,
    rows: [['Total sales', d.sales], ['Orders', d.orders], ['Cancelled orders', d.cancelled], ['Commission accrued', d.commission]], ...view('Open reports', url) });

/** To a new account holder (password or Google): the login exists, and what happens next. */
export function accountCreatedCustomer(d: { name: string; method: string }, portalUrl: string): MailContent {
  const l = layout({
    preheader: 'Your portal login is ready.',
    title: 'Welcome to 99 Purity Wholesale',
    intro: `Hello ${oneLine(d.name, 80) || 'there'}, your portal login has been created.`,
    rows: [['Sign-in method', d.method]],
    paragraphs: ['Sign in, confirm your details once and you can order straight away. If you were invited by your company, your access is already waiting.'],
    button: { label: 'Open the portal', url: portalUrl },
    footnote: 'If you did not create this login, please reply to this email.',
  });
  return { subject: 'Welcome to 99 Purity Wholesale', ...l };
}

/** To the team: someone created a login. */
export function accountCreatedTeam(d: { name: string; email: string; method: string }, adminUrl: string): MailContent {
  const l = layout({
    preheader: `New portal sign-up: ${oneLine(d.email, 80)}`,
    title: 'New portal sign-up',
    intro: 'Someone created a portal login. They can open their account and order without approval.',
    rows: [['Name', d.name], ['Email', d.email], ['Sign-in method', d.method]],
    button: { label: 'Open organizations', url: adminUrl },
  });
  return { subject: `New portal sign-up: ${oneLine(d.email, 100)}`, ...l };
}
