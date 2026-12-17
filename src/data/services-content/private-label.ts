import type { ServiceContent } from './types';

const privateLabel: ServiceContent = {
  slug: 'private-label',
  meta: {
    title: 'Private Label Peptides USA | White Label Research Compounds',
    description: 'Private label and white label research peptides, USA manufactured. COA issued under your brand. Minimum 10 units per private label SKU per order.',
    keywords: [],
  },
  hero: {
    eyebrow: 'Brand Equity',
    h1: 'Private Label & White Label Research Peptides',
    subtitle: "Your clients remember the name on the vial. If that name is someone else's, every reorder is a reminder that they could buy direct. Private label changes who owns that relationship. We manufacture research compounds in the United States and package them under your brand, and your artwork goes on the vial label itself. No manufacturing operation needed on your side. Entry starts at 10 units per private label SKU per order.",
    ctaText: 'Inquire About Private Label',
    ctaMsg: "Hi, I'm interested in Private Label / White Label research peptides. My business and target volume: ",
  },
  intro: {
    heading: 'What Owning the Brand Changes for Your Buyers',
    body: [
      'Professional buyers in this market do not take purity on trust. They ask who tested the batch, what method was used, and whether the paperwork matches the vial in front of them. A brand that answers those questions quickly gets a second order.',
      'Building that credibility used to mean building a facility. Synthesis, testing relationships, fill and finish, label printing, documentation control. That is the barrier this programme removes, and it is the reason a small operator can now put a serious product line on the shelf.',
      'What you get from it is harder for a competitor to copy than a price. Clients who buy your brand have to re-evaluate a different one to leave. Reorders stop being a fresh negotiation. The line you build becomes commercially distinct from every other operator selling the same underlying compound.',
      'You pick the compounds, the milligram specification and the kit configuration. The certificate of analysis goes out under your product line, and we stay off it.',
    ],
  },
  benefits: [
    {
      icon: 'Tag',
      title: 'Full Brand Identity on the Product',
      description: 'Your name, logo and artwork print on the vial label itself, not just on the box it ships in. The client holding that vial sees your brand on the product.',
    },
    {
      icon: 'ShieldCheck',
      title: 'COA Issued Under Your Brand Name',
      description: 'Freedom Diagnostic issues a batch-matched certificate of analysis that carries your product line designation. We are not named on certificates that go to your clients.',
    },
    {
      icon: 'Award',
      title: 'The Same Purity Standard as the Catalogue',
      description: 'Every private label batch is held to ≥99.0% purity. There is no separate standard for branded runs, and no batch ships without a passing result.',
    },
    {
      icon: 'Globe',
      title: 'United States Manufacturing Throughout',
      description: 'Synthesis and packaging both happen domestically, with no imported raw materials in the production chain.',
    },
    {
      icon: 'Package',
      title: 'Flexible SKU Configuration',
      description: 'Compound selection, milligrams per vial, kit size and artwork are all configurable. Multi-SKU lines are normal rather than an exception.',
    },
    {
      icon: 'Handshake',
      title: 'A Supplier That Stays Out of Your Market',
      description: 'We sell business to business only. We do not sell to your client base, and we do not appear on your client-facing documents. Your buyers have no route around you to us.',
    },
  ],
  howItWorks: [
    {
      number: '01',
      title: 'Application and Volume Assessment',
      description: 'We start with where your business actually is. Current or projected order volume decides eligibility, and we review it during the application rather than after you have committed to artwork.',
    },
    {
      number: '02',
      title: 'Product Line Configuration',
      description: 'You choose the compounds, the milligram specifications and the kit configurations. We advise on what fits the market you are selling into. A line that looks good on paper can still be wrong for your buyers.',
    },
    {
      number: '03',
      title: 'Label Artwork and Documentation Design',
      // Approved replacement wording. The previous final sentence referred design
      // work out to third parties, which contradicts /services/label-design.
      description: 'Artwork is built to our specification sheet, which covers dimensions, compliance text, mandatory data fields and accepted file formats. You can supply finished artwork, or we can design it for you. Every label is approved before anything goes into production.',
    },
    {
      number: '04',
      title: 'Batch Production and Testing',
      description: 'Your batch is produced to the same standard as our catalogue stock. Freedom Diagnostic then runs independent third-party verification by HPLC for purity and mass spectrometry for identity.',
    },
    {
      number: '05',
      title: 'Packaging and COA Generation',
      description: 'Verified units are labelled with your artwork and packed for shipment. The certificate of analysis is generated against your product line designation and travels with the order.',
    },
    {
      number: '06',
      title: 'Ongoing Reorder and Scale',
      description: 'Reorders run on a shorter cycle once the account is established. Per-unit cost comes down as your monthly volume moves you up the tiers.',
    },
  ],
  comparisonTable: {
    heading: 'Private Label and Unbranded Wholesale Compared',
    rows: [
      { businessType: 'Who owns the client relationship', suitable: true, reason: "Private label: your brand holds it, and a client who wants to leave has to evaluate someone else's brand first. Unbranded wholesale: nothing holds it, because the product is identical wherever they buy it." },
      { businessType: 'Pricing position', suitable: true, reason: 'Private label: you compete on your brand and your service. Unbranded wholesale: you compete on price, against everyone selling the same vial.' },
      { businessType: 'Minimum order requirement', suitable: false, reason: 'Private label: higher, because setup and artwork carry real cost. Unbranded wholesale: lower, and better suited to an operator still testing demand.' },
      { businessType: 'Time to first order', suitable: false, reason: 'Private label: add two to four weeks for artwork approval and the production run. Unbranded wholesale: immediate, because catalogue stock ships on the standard cycle.' },
      { businessType: 'Long-term brand equity', suitable: true, reason: 'Private label: builds with every reorder, and stays with you. Unbranded wholesale: none accumulates.' },
      { businessType: 'Product line differentiation', suitable: true, reason: 'Private label: your line is commercially distinct from competitors selling the same compound. Unbranded wholesale: no differentiation is possible.' },
    ],
  },
  pricingSection: {
    heading: 'Private Label Volume Requirements',
    subheading: 'Thresholds exist so the economics work on both sides. Artwork setup, COA template configuration and a dedicated production run all cost money before a single unit ships. Below a certain volume, neither party makes that back.',
    tiers: [
      { name: 'Standard PL', volume: '20–39 kits/month', description: 'Entry-level eligibility. Label artwork configuration and COA template setup. Standard processing queue.', highlight: false },
      { name: 'Volume PL', volume: '40–99 kits/month', description: 'Priority processing, expanded SKU configuration options, and enhanced COA documentation options.', highlight: true },
      { name: 'Enterprise PL', volume: '100+ kits/month', description: 'Full private label infrastructure, custom packaging design consultation, dedicated account management, and first-to-market compound access.', highlight: false },
    ],
    footer: 'The minimum order per private label SKU per order is 10 units. That applies to each SKU separately, so a four-SKU line means at least 10 units of each, not 10 units spread across the four. Eligibility sits at typically 20 kits per month across your private label product line, assessed during the application against current or projected volume. Private label pricing is available on application and volume verification.',
  },
  technicalDeepDive: {
    heading: 'The Technical Requirements of Private Label Research Compounds',
    subheading: 'What makes private label documentation credible',
    body: [
      'A private label line is only as strong as the paperwork behind it. Business buyers read certificates of analysis closely, and a weak one ends the conversation before price is ever discussed.',
      'Every private label batch for a qualifying account is tested by Freedom Diagnostic, an independent third-party United States laboratory. That is a different thing from an internal quality certificate, which a manufacturer can issue on its own authority whatever the batch actually contains. The distinction matters to your buyers, so it should matter to you when you choose a supplier.',
      'Your certificate carries compound identity confirmation by HPLC retention time against a reference standard, purity percentage by HPLC area percentage method, molecular weight confirmation by mass spectrometry, the batch number, the production date, the testing date and identification of the analytical laboratory. Your private label designation and brand name sit on the document.',
      'Label artwork follows a technical specification sheet issued during onboarding. It sets the minimum font size for the active compound name and specification. Placement of compliance text, the mandatory data fields and the field for a COA QR code or reference number are all fixed by the same sheet. The research-use disclaimer reads "For Research Use Only. Not for Human Consumption." and its placement is fixed by the sheet.',
    ],
    statsTable: [
      { label: 'COA testing methodology', value: 'HPLC for purity, mass spectrometry for identity confirmation' },
      { label: 'Testing laboratory', value: 'Freedom Diagnostic, independent, United States' },
      { label: 'Purity standard', value: '≥99.0%, all private label batches' },
      { label: 'Label customisation', value: 'Full brand name, logo, artwork, compliance text' },
      { label: 'COA brand reference', value: 'Your product designation on the document' },
      { label: 'Setup time, first order', value: '2 to 4 weeks, including artwork approval and batch production' },
      { label: 'Reorder lead time', value: '5 to 10 business days, established accounts' },
      { label: 'Available compounds', value: 'Across 8 research categories' },
    ],
  },
  trustSection: {
    heading: 'Why Private Label Clients Choose 99 Purity Wholesale',
    points: [
      'Independent third-party verification. Freedom Diagnostic tests every private label batch by HPLC and mass spectrometry, and we name the laboratory rather than referring vaguely to third-party testing.',
      'United States manufacturing. Synthesis and packaging are domestic, with no imported raw materials in the chain.',
      'One purity standard. The ≥99.0% requirement applies to your branded batch exactly as it applies to catalogue stock.',
      'A supplier that is not your competitor. Business to business only. We do not sell to your client base.',
      'Configuration that fits your market. Compounds, milligram specifications, kit sizes and artwork are yours to set, across multiple SKUs on one account.',
      'Discreet fulfilment. We are a silent production partner. Our name does not appear on documents your clients see.',
    ],
  },
  faqs: [
    { q: 'What is private label in the research peptide industry?', a: 'It means your brand goes on compounds we manufacture. You own the brand and the client relationships. We handle synthesis, testing and packaging to the specification you set. Nothing about the arrangement is visible to your buyers.' },
    { q: 'What is the difference between private label and white label peptides?', a: 'Across this industry the two terms get used interchangeably, which causes real confusion when buyers compare suppliers. Configuration is what actually separates them. White label means a generic product with your brand applied to it. Private label means the product itself is configured to your specification, including compounds, milligram specs and packaging. Here both sit inside one programme with one set of terms, and the customised private label configurations are reserved for qualifying volume accounts. If a supplier quotes you separate white label and private label terms, ask which one you are actually buying.' },
    { q: 'What is the minimum volume required for private label eligibility?', a: 'Typically 20 kits per month across your private label product line. We assess it during the application against your current or projected order volume. A business with firm forecasts and no order history is not automatically excluded. The separate per-order rule is 10 units per private label SKU.' },
    { q: 'Do I need to design my own labels?', a: 'You or your design team create the artwork. We supply a specification document covering dimensions, compliance text, mandatory fields and file formats, and we approve all artwork before production begins. Without a designer in-house, we can refer you to designers who already work to our specification, which usually saves a revision cycle.' },
    { q: 'What compliance text is required on private label research compound labels?', a: 'Labels must carry the compound name and specification, the disclaimer "For Research Use Only. Not for Human Consumption.", a batch number field, and storage instructions. Additional text may apply depending on your business and the states you distribute into. Full requirements come with your onboarding pack. These are our programme requirements for labels we produce. They are not a statement of what any law requires of you, and your own obligations are worth confirming with your counsel.' },
    { q: 'Will the COA show my brand name or 99 Purity Wholesale?', a: 'Your brand. Freedom Diagnostic issues the certificate showing your brand and product line designation. Our name is not referenced on client-facing certificates for private label accounts. This is worth checking carefully when you compare suppliers, because some print their own name on the certificate that reaches your client. A certificate that names your manufacturer tells your buyer exactly who to call instead of you.' },
    { q: 'Which compounds are available for private label?', a: 'The programme covers the full catalogue across eight research categories. Commonly configured compounds include semaglutide, tirzepatide, retatrutide, BPC-157, TB-500, ipamorelin, CJC-1295, NAD+, Epithalon and amino acid compounds. We confirm current availability during product selection rather than promising a compound before we have checked it.' },
    { q: 'Can I private label multiple compounds simultaneously?', a: 'Yes, and most accounts do. Multi-SKU lines are standard, with every approved SKU configured on one account. The 10-unit minimum applies per SKU per order, so plan the order around each SKU rather than the line as a whole. A six-SKU line means at least 60 units per order in total.' },
    { q: 'How long does the first private label order take?', a: 'Two to four weeks, typically. That window covers artwork approval, COA template setup, account configuration and the production and testing cycle. Reorders on established accounts run in five to ten business days, since the setup work is already done.' },
    { q: 'Can I use private label products in my dropshipping operation?', a: 'Yes, for qualifying volume accounts. Branded product ships from our facility straight to your client, carrying your label and your certificate. Requirements are the standard private label ones plus dropshipping account eligibility. How the two programmes combine depends on your setup, so raise it on the first call.' },
    { q: 'Are private label products shipped differently than standard wholesale products?', a: 'The shipping process itself is the same. What differs is what arrives: vials carry your label, and the documentation is branded to your product line. Outer packaging is standard domestic shipping material.' },
    { q: 'What happens if a private label batch fails quality testing?', a: 'It is rejected and reproduced. No private label unit ships without a passing certificate of analysis from Freedom Diagnostic against the ≥99.0% standard. This is rare, but it does add time when it happens. You hear from us immediately with a revised timeline, rather than watching a delivery date slide quietly.' },
    { q: 'Can I sell private label products internationally?', a: 'Manufacturing and fulfilment are United States only, and we ship to all 50 states. We do not support international distribution directly, because the regulatory complexity varies too much by market for us to take it on. Operators selling abroad take delivery here and handle onward shipment themselves, subject to the import and export rules of the destination market.' },
    { q: 'How is private label pricing structured?', a: 'Pricing reflects four things: per-unit manufacturing cost, independent testing cost, label application cost, and a private label programme fee. Per-unit cost sits slightly above unbranded wholesale at the same volume, which is what pays for the branding. Figures are provided at application, once volume is verified.' },
    { q: 'Does my private label relationship with 99 Purity Wholesale remain confidential?', a: 'Yes, strictly. We do not reference your brand publicly or to third parties, and we do not identify ourselves as the manufacturer on documents your clients see. Think of us as a silent production partner, which is the whole point of the arrangement.' },
  ],
  relatedServices: [
    { slug: 'dropshipping', title: 'Peptide Dropshipping Program', description: 'Pair your branded line with fulfilment direct to your clients, so you hold no inventory and your brand still arrives on the vial.' },
    { slug: 'sales-distribution', title: 'B2B Sales & Distribution Development', description: 'Build the distribution network that puts your private label line in front of more accounts, with territory and partner structure designed around it.' },
    { slug: 'fulfillment-consulting', title: 'Fulfillment Consulting', description: 'Already shipping your own orders? Tighten the operation so a growing branded line does not outrun the process behind it.' },
  ],
};

export default privateLabel;
