import { describe, expect, it } from 'vitest';
import { applicationApproved, applicationReceivedApplicant, applicationReceivedTeam, applicationRejected, esc } from '@/lib/mail/templates';

const evil = '<script>alert(1)</script> "x" & <a href="https://evil.example">click</a>';

describe('application e-mails', () => {
  it('escape everything a person typed (no markup or links can be injected)', () => {
    const m = applicationReceivedTeam({ company: evil, contactName: evil, contactEmail: 'a@b.co', products: evil, notes: evil, website: evil }, 'https://99puritywholesale.com/hq-x7k4/applications');
    expect(m.html).not.toContain('<script>');
    expect(m.html).not.toContain('<a href="https://evil.example">');
    expect(m.html).toContain('&lt;script&gt;');
    expect(m.html).toContain('href="https://99puritywholesale.com/hq-x7k4/applications"');
  });
  it('subjects are one line', () => {
    expect(applicationReceivedTeam({ company: 'Acme\r\nBcc: x@y.z', contactName: 'A', contactEmail: 'a@b.co' }, 'https://x.test').subject).not.toMatch(/[\r\n]/);
  });
  it('refuses a non-http link and renders without a button', () => {
    const m = applicationApproved({ contactName: 'A', company: 'B' }, 'javascript:alert(1)');
    expect(m.html).not.toContain('javascript:');
    expect(m.text).not.toContain('javascript:');
  });
  it('produces subject, html and text for each template', () => {
    for (const m of [applicationReceivedApplicant({ contactName: 'Dr A', company: 'Acme' }), applicationApproved({ contactName: 'Dr A', company: 'Acme', note: 'Welcome' }, 'https://x.test/login'), applicationRejected({ contactName: 'Dr A', company: 'Acme', note: 'Missing license' })]) {
      expect(m.subject.length).toBeGreaterThan(5);
      expect(m.html).toContain('99 Purity Wholesale');
      expect(m.text).toContain('Research use only');
    }
  });
  it('esc handles quotes', () => { expect(esc(`"'<>&`)).toBe('&quot;&#39;&lt;&gt;&amp;'); });
});

describe('staff-edited wording', () => {
  it('fills known placeholders, drops unknown ones and escapes the result', async () => {
    const { editedNotice } = await import('@/lib/mail/templates');
    const m = editedNotice({ subject: 'Invoice {{invoice_number}}{{nope}}', body: 'Hello\n\nFile: {{title}}' }, { invoice_number: 'INV-1\r\nBcc: x', title: '<b>x</b>' }, { label: 'Open', url: 'https://example.test/a' });
    expect(m.subject).toBe('Invoice INV-1 Bcc: x');
    expect(m.html).not.toContain('<b>x</b>');
    expect(m.text).toContain('File: <b>x</b>');
  });
});

describe('order e-mails', () => {
  it('show the items, payment details and both addresses, escaped, in light and dark', async () => {
    const { zellePaymentCustomer } = await import('@/lib/mail/templates');
    const m = zellePaymentCustomer({
      order: 'ORD-1', amount: '$150.00', zelle: '+1 (555) 010-0000',
      details: {
        number: 'ORD-1', date: 'Dec 15, 2026', invoice: 'INV-1', status: { label: 'Awaiting payment', tone: 'wait' }, method: 'Zelle',
        lines: [{ name: 'BPC-157', pack: '10mg × 10 vials per kit', quantity: 2, unit: '$75.00', total: '$150.00', image: 'https://example.test/a.jpg' }],
        subtotal: '$150.00', total: '$150.00', balance: '$150.00', billing: '<b>Lab</b>\n1 Main St', billingNote: 'Same as shipping address', shipping: '<b>Lab</b>\n1 Main St', from: '99 Purity Wholesale\nsales@example.test',
      },
    }, 'https://example.test/o');
    for (const part of ['BPC-157', '10mg × 10 vials per kit', 'Qty 2', 'Awaiting payment', 'Zelle', 'Billing address', 'Shipping address', 'https://example.test/a.jpg', 'prefers-color-scheme:dark']) expect(m.html).toContain(part);
    expect(m.html).not.toContain('<b>Lab</b>');
    expect(m.text).toContain('- BPC-157 (10mg × 10 vials per kit): 2 x $75.00 = $150.00');
    expect(m.text).toContain('Payment status: Awaiting payment');
  });
});
