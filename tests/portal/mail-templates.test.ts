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
