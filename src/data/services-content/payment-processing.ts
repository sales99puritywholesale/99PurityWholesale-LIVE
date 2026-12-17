import type { ServiceContent } from './types';

const paymentProcessing: ServiceContent = {
  slug: 'payment-processing',
  meta: {
    title: 'Peptide Payment Processing and Merchant Accounts | 99 Purity',
    description: 'Peptide payment processing for RUO brands. Merchant account readiness, secure checkout, backup and reconciliation. Your provider approves. We get you ready.',
    keywords: [
      'peptide payment processing',
      'peptide payment processor',
      'peptide merchant account',
      'RUO peptide payment processor',
      'high-risk peptide payment processing',
      'peptide payment gateway',
      'backup payment processor',
      'merchant account for peptide businesses',
      'secure checkout setup',
      'payment reconciliation support',
    ],
  },
  hero: {
    eyebrow: 'Payments',
    h1: 'Peptide Payment Processing, Set Up Right',
    subtitle: 'Peptide payment processing is the card and bank setup that lets a research peptide business take money online. It needs three separate things. A merchant account, which is your permission to accept cards. A gateway, which carries the transaction. And a provider willing to underwrite your category in the first place. We help you get ready for that review, set up your checkout, and we offer placement support through specialist processing partners. We do not process your transactions and we do not approve your account. Your payment provider makes that decision about your business. Open to existing wholesale accounts and other legitimate RUO peptide businesses in the United States.',
    ctaText: 'Ask About Payment Processing',
    ctaMsg: "Hi, I'd like to ask about payment processing for my RUO peptide business. My website and model: ",
  },
  intro: {
    heading: 'What Payment Processor Accepts Peptides',
    body: [
      'This is the question buyers actually type, so here is the direct answer. No large general purpose payment platform publishes a list that says peptides are welcome. Acceptance for this category comes from specialist providers and from acquiring banks that have decided to underwrite it. That route exists, and it is the route most RUO sellers end up on.',
      'It helps to know what the big platforms’ published policies actually say, because the common claim that they simply ban peptides is not quite what is written down. Their published rules turn on two things. The first is labelling, and incorrectly labelled research chemicals sit on the prohibited side of the line. The second is category, and card not present prescription only pharmaceuticals sit in a restricted tier that needs extra review before anyone is approved. Those lists also state plainly that they are representative and not exhaustive, which is why a category can be declined without ever appearing by name.',
      'Read that carefully and something useful falls out. The variable you control is how your business is described, documented and presented. A storefront that names [compounds scientifically](/products), carries [research use only](/compliance) wording where it belongs, and makes no dosage or health claims is a different underwriting proposition from one that reads like a consumer health shop. Same molecules. Different risk file.',
      'You will also see this sold as high-risk peptide payment processing. High risk is an underwriting classification, not a verdict on your product. It means an acquiring bank has judged the category to carry more credit, dispute or regulatory exposure, so the pricing and the conditions reflect that. What we do here is get your file and your checkout into shape, then work the specialist route with you. What we never do is tell you the answer is guaranteed.',
    ],
  },
  benefits: [
    {
      icon: 'ClipboardCheck',
      title: 'Merchant Account Readiness Review',
      description: 'We go through your site, your policies and your history the way an underwriter will, and hand you a plain list of what would need to change before a provider sees it. A file that is ready moves. A file that is half ready waits.',
    },
    {
      icon: 'Code',
      title: 'Gateway and Platform Guidance',
      description: 'Acquiring bank, processor, merchant account and gateway are four different things, and knowing which one you are short of saves weeks. We work out whether you need a gateway, a merchant account, or both, and what your storefront platform can actually connect to.',
    },
    {
      icon: 'MonitorSmartphone',
      title: 'Secure Checkout Setup',
      description: 'Hosted or embedded, built so raw card data stays off your systems, with research use acknowledgement, account gating and age gating built as real steps in the flow rather than small print nobody has to pass.',
    },
    {
      icon: 'ShieldCheck',
      title: 'Backup Arrangement Planning',
      description: 'One merchant account is one point of failure. We plan the second arrangement while your first one is clean, because a clean history is the asset you are spending, and a second MID with the same provider is not real redundancy.',
    },
    {
      icon: 'BarChart3',
      title: 'Reconciliation Support',
      description: 'Matching eight separate records, from storefront orders through gateway reports, settlement batches, fees, refunds, chargebacks and reserve movements to the bank deposit, then explaining why the deposit is smaller than the sale. It runs on reports and never touches your funds.',
    },
    {
      icon: 'Handshake',
      title: 'Placement Support Through Specialist Partners',
      description: 'We work with specialist processing partners and support your application through them. The underwriting decision stays with the provider, and so does the timing. We are not an acquiring bank and we do not approve accounts.',
    },
  ],
  howItWorks: [
    {
      number: '01',
      title: 'You Tell Us Where You Are',
      description: 'Message us with your website address and a one line description of your RUO model. If you already have a merchant account and it is in trouble, say that at the start, because it changes the order of everything below.',
    },
    {
      number: '02',
      title: 'We Review Readiness',
      description: 'We go through your site against the underwriting checklist, look at your platform, and work out whether you need a gateway, a merchant account, or both. You get a plain list of what would need to change before a provider sees it.',
    },
    {
      number: '03',
      title: 'We Talk Through the Route',
      description: 'Which arrangement shape fits your volume, your delivery model and your risk profile, and what the realistic trade offs are between them. Aggregator or your own merchant ID is the first fork, and it is not a small one.',
    },
    {
      number: '04',
      title: 'Placement Support',
      description: 'We work with specialist processing partners and support your application through them. The underwriting decision stays with the provider, and so does the timing. Nobody outside that decision can promise you an outcome or a date.',
    },
    {
      number: '05',
      title: 'Checkout Build, Where It Applies',
      description: 'We set up or adjust the checkout so the approved arrangement actually works on your storefront, including the attestation and gating steps that an RUO flow needs.',
    },
    {
      number: '06',
      title: 'Go Live',
      description: 'This happens when the provider has approved and the technical work is finished. Both have to be true, and neither one on its own gets you trading.',
    },
    {
      number: '07',
      title: 'Reconciliation, If You Want It',
      description: 'Once money is flowing, the reporting side is worth setting up properly, and we can work through it with you. Steps two and three are useful on their own, whoever you end up applying to.',
    },
  ],
  comparisonTable: {
    heading: 'Who This Service Is For, and Who It Is Not For',
    rows: [
      { businessType: 'A legitimate RUO research peptide business in the United States', suitable: true, reason: 'This is the market we work in, and the category the specialist route exists for.' },
      { businessType: 'An existing 99 Purity Wholesale account adding a storefront', suitable: true, reason: 'Your supply side is already in place, so the payment question is the one standing between you and trading.' },
      { businessType: 'Launching, and want the payment question answered before you build', suitable: true, reason: 'Far cheaper to build to the requirements than to rebuild a storefront an underwriter has already read.' },
      { businessType: 'Established and trading, wanting a second arrangement in place before you need one', suitable: true, reason: 'A clean history is the asset you spend on a second approval, and you only have it while the first account is healthy.' },
      { businessType: 'Declined or terminated, and wanting to know which part of the file caused it', suitable: true, reason: 'A decline from one provider is one underwriter’s answer, not a verdict on the category. The useful response is to find the cause.' },
      { businessType: 'Selling for human use, or wanting to make therapeutic or medical claims', suitable: false, reason: 'That is a different category with different rules, and it is not what this service supports.' },
      { businessType: 'Wanting guaranteed approval or an instant answer', suitable: false, reason: 'Nobody outside the acquiring decision can give either. Underwriting is a review, not a signup.' },
      { businessType: 'Unwilling to meet a provider’s documentation and content requirements', suitable: false, reason: 'The site is the file. If nothing about how it reads can change, the category problem does not go away.' },
      { businessType: 'Based outside the United States', suitable: false, reason: 'The United States is the market we work in, and provider routes do not transfer across jurisdictions.' },
    ],
  },
  technicalDeepDive: {
    heading: 'Merchant Account, Gateway, Processor and Acquirer',
    subheading: 'Four words used as if they mean the same thing, and what each one actually does',
    body: [
      'Most confusion in this market comes from four words used interchangeably, and the four components they name do four different jobs. The acquiring bank is the card network member that contracts with you, sponsors you into the networks and settles your funds, and nothing happens without one. The payment processor routes and processes the transaction between your checkout, the networks and the issuing bank, but does not by itself sponsor you into the card networks. The merchant account is your acquiring arrangement and your permission to accept cards under your own merchant ID, and it is not a bank account and not automatic. The payment gateway captures card details at checkout, encrypts or tokenises them, sends the authorisation request and returns approve or decline, and it neither creates your banking relationship nor holds your funds. A payment service provider bundles several of these and sells them as one product, which is convenient and also why buyers often cannot tell which piece they are short of.',
      'Two distinctions matter before you apply. On an aggregator you trade under somebody else’s master merchant account as a sub merchant, which is quick to start and can be withdrawn quickly too, because the category sits inside their risk appetite and not yours. Your own merchant account is underwritten in your name, under your own merchant ID, which takes longer to get and is harder to lose by category sweep. Separately, research use only labelling is not a shield. RUO wording describes how a product may be sold and used, and it does not oblige any payment provider to accept the account. Done properly it helps your file. It does not decide the outcome.',
      'Recurring billing. If you plan to bill on a schedule, say so at application time. Recurring models change the dispute profile and the underwriting questions.',
      'Underwriting looks at business identity and ownership, website and product presentation, [product naming and claims](/glossary), expected monthly volume and average ticket, processing history, chargeback history and ratio, terminated merchant records, delivery model and fulfilment, and your policy pages. A reserve is money the provider holds back from your settlements to cover disputes that may arrive later. A rolling reserve holds a percentage of each batch and releases it after a set period, an upfront reserve asks for a sum at the start, and a cap limits how much you can process in a period. These are normal for a category assessed as higher risk, and they are set by the provider after underwriting, so nobody outside that decision can promise you a number.',
      'We will not print an approval time, and you should treat any firm number you see with suspicion. Pages in this market contradict themselves on exactly this point, promising same day approval in one band and one to two business days in another. What actually drives the clock is more boring. How complete your application is, whether your processing statements exist and are clean, whether your site already meets the provider’s content requirements, and whether anything in your history needs explaining. Approval is also not binary: a provider may approve you with a reserve, with a volume cap, or on condition that specific website changes happen first.',
      'Keeping card data out of your systems reduces how much of the PCI Data Security Standard applies to you. It does not make you compliant and we do not claim it does. PCI DSS is set by the PCI Security Standards Council and enforced through the card brands, your obligations depend on how your checkout is actually implemented, and formal assessment is work for a qualified assessor. We will tell you where the boundary falls for your build. We will not certify you, and nobody building a website can.',
    ],
    statsTable: [
      { label: 'Acquiring bank', value: 'Contracts with you, sponsors you into the networks, settles your funds' },
      { label: 'Payment processor', value: 'Routes the transaction; does not sponsor you into the networks' },
      { label: 'Merchant account', value: 'Your permission to accept cards under your own merchant ID' },
      { label: 'Payment gateway', value: 'Captures and tokenises card details, returns approve or decline' },
      { label: 'Aggregator model', value: 'Sub merchant under another master account, fast to start, fast to withdraw' },
      { label: 'Reserve types', value: 'Rolling, upfront and volume caps, all set by the provider after underwriting' },
      { label: 'Approval timeline', value: 'Not published by us, and driven by file completeness rather than any promise' },
      { label: 'Market served', value: 'United States RUO peptide businesses' },
    ],
  },
  dataTable: {
    heading: 'Backup Arrangement Shapes',
    intro: 'One merchant account is one point of failure. If it closes, your storefront stops taking money that day. Here are the shapes a second arrangement can take, and what each one really gives you.',
    header: ['Arrangement', 'What it gives you', 'What to watch'],
    rows: [
      ['Idle failover account', 'A separate, approved account kept dormant and ready to switch on', 'Dormant accounts can be closed for inactivity, and minimum monthly fees may still apply'],
      ['Split or balanced volume', 'Live volume across two accounts, so losing one halves your capacity and does not stop it', 'More reconciliation work, two sets of terms, two sets of reports'],
      ['ACH as a second rail', 'A different payment rail entirely, so a card decision does not take everything', 'Separate provider, separate rules, and customers have to be willing to use it'],
      ['Second MID with the same provider', 'Easy to arrange, useful for routing', 'Not real redundancy. One provider decision can still close both'],
    ],
    footer: [
      'That last row is the one to be careful about. A second merchant ID under the same provider is often sold as redundancy. It is not. If the provider exits your category, both MIDs go. Genuine redundancy means a separate underwriting decision behind a separate relationship.',
      'Two practical caveats. Some provider contracts include exclusivity terms that restrict running a second arrangement, so the contract has to be read before you commit. And a second account usually carries its own minimum fees whether or not you push volume through it, which is a real cost to weigh against the risk it removes.',
    ],
  },
  checklist: {
    heading: 'Website Requirements Before Underwriting',
    intro: 'An underwriter will open your website. For this category, that visit carries more weight than almost anything else in the file. These 15 items across two tiers are the checklist we work through with clients, and it is grouped honestly, because not every item is a requirement everywhere.',
    groups: [
      {
        leadIn: 'Tier one. General readiness, and worth doing regardless.',
        items: [
          'A clear business identity, with a real trading name and a way to reach you',
          'Contact information that works and is easy to find',
          'Refund and replacement policy, published and consistent with what you actually do',
          'Shipping policy, including handling times and destinations',
          'Terms of service',
          'Privacy policy',
          'Consistent business information everywhere it appears, including your policy pages, your checkout and your contact page',
          'Product descriptions that match what you actually ship',
        ],
      },
      {
        leadIn: 'Tier two. Category presentation, and this is where files get decided.',
        items: [
          'Compounds named scientifically throughout, including page titles and product names',
          'No dosage instructions anywhere on the site',
          'No health, therapeutic or outcome claims, including in blog content and image alt text',
          'Research use only wording present where it belongs on product pages',
          'A site wide research use disclaimer',
          'Documentation presented as technical specification, not as consumer reassurance',
          'No before and after imagery, no testimonials about personal results',
        ],
      },
    ],
    footer: [
      'A third tier is provider specific, and only your provider can tell you which of those apply. Treat that tier as questions to ask, not as a specification to build to. Requirements differ by provider, and building to the wrong one costs twice.',
    ],
  },
  trustSection: {
    heading: 'Where We Stand, and Where We Do Not',
    points: [
      'We are not an acquiring bank, a payment processor of record or an underwriter, and we do not hold your funds. Approval is your payment provider’s decision about your business.',
      'We do not guarantee approval, and we will not quote you an approval time. Anyone promising either is promising something outside their control.',
      'We do not quote provider side costs. Rates, per transaction fees, reserves, chargeback fees and minimums are set by the provider after underwriting.',
      'Reconciliation work runs on reports and never touches your funds or your settlement. It tells you where your money went, not where it goes next.',
      'We will tell you where the PCI boundary falls for your build. We will not certify you, because formal assessment is work for a qualified assessor.',
      'Website readiness is grouped honestly into general readiness, category presentation and provider specific requirements, because not every item applies everywhere. Treat the provider specific tier as questions to ask, not a specification to build to.',
    ],
  },
  faqs: [
    { q: 'What payment processor accepts peptides?', a: 'No large general purpose platform publishes peptides as an accepted category. Acceptance comes from specialist providers and from acquiring banks that have chosen to underwrite it. Their published rules turn on labelling and category presentation, and those lists state that they are representative and not exhaustive. So the practical answer is that a specialist route exists, and whether you get on it depends on your file.' },
    { q: 'Can a startup get a peptide merchant account?', a: 'Yes, it happens, and it is harder than for a trading business. With no processing history an underwriter has nothing behind your projections, so expect more weight on the website, the documentation and the owner, and expect reserve or cap conditions to be more likely. Volume projections that match the rest of your file help. Projections that look optimistic hurt.' },
    { q: 'What documents are needed for a peptide merchant account?', a: 'Expect to be asked for business formation and ownership documents, identification for the owners, a business bank account, and recent processing statements if you have ever processed. Beyond the paperwork the website is reviewed as evidence in its own right, along with your refund, shipping and terms pages. Exact lists differ by provider, so confirm the list with whoever is reviewing you before you start gathering.' },
    { q: 'How long does payment processing approval take?', a: 'We do not publish a number, because we do not control it and neither does anyone else selling you help. What we can tell you is what moves it. A complete application, clean processing statements, a site that already meets the content requirements, and a clear explanation for anything unusual in your history. Pages that promise same day or instant approval tend to contradict themselves further down their own page.' },
    { q: 'What is a rolling reserve?', a: 'It is money held back from your settlements to cover disputes that may arrive later. A rolling reserve keeps a percentage of each batch and releases it after a set period, so there is always a balance held while you trade. It is normal for a category assessed as higher risk. The percentage and the hold period are set by the provider after underwriting, which is why we will not quote you one.' },
    { q: 'Do peptide businesses need LegitScript?', a: 'This one genuinely depends on your route, and the market disagrees with itself about it. One widely ranking page states it is not required for a domestic RUO account. Another recommends it. Both cannot be a general rule. Certification requirements come from the specific provider and the specific arrangement, so the honest answer is to ask what your route requires before you spend money on certification you may not need.' },
    { q: 'Can I use Shopify or WooCommerce?', a: 'Your platform determines which gateways you can connect, and it is a real constraint worth checking early. Some platforms push you towards their own payment product, which tends to be the one least likely to accept this category, while others connect to a third party gateway which is what a specialist route needs. Tell us what you are on and we will tell you what it can and cannot connect to before anyone applies.' },
    { q: 'What is a backup payment processor and do I need one?', a: 'It is a second, separately underwritten arrangement you can fall back on if your main account closes. It matters because a closure stops your storefront taking money immediately, and applying for a replacement is hardest in the week you have just been terminated. Set it up while your history is clean. Be aware that a second merchant ID with the same provider is not real redundancy, and that a second account usually carries its own minimum fees.' },
    { q: 'What does reconciliation support include?', a: 'It is the work of matching storefront orders to gateway reports, settlement batches, fees, refunds, chargebacks, reserve movements and the deposit that finally reaches your bank, then explaining the differences. It runs on reports and it never touches your funds. If your deposits and your order records have stopped agreeing, bring a month of statements and the order export that should match them.' },
    { q: 'What does peptide payment processing guidance cost?', a: 'The honest position is that there are two separate costs and only one of them is ours. Provider side costs, meaning rates, per transaction fees, reserves, chargeback fees and any minimums, are set by the provider after underwriting, and we cannot quote them. Our own scope and fee depends on how much of the work is review, build or ongoing support, so we price it against your situation after the readiness review. Ask us and we will tell you what we would charge for yours.' },
    { q: 'Can 99 Purity Wholesale guarantee payment processing approval?', a: 'No. Approval is the provider’s decision about your business, and nobody who is not the acquiring institution can promise it. Anyone who does is promising something outside their control, which is the same position our website development page takes on this. What we can do is get your file and your site into the best shape we can before it is reviewed.' },
    { q: 'How do I get started?', a: 'Message us with your website address and one line about your RUO model. If you have been declined or terminated, say so at the start. We will come back with where you stand and what we would look at first.' },
  ],
  relatedServices: [
    { slug: 'website-development', title: 'Peptide Business Website Development', description: 'The build side, including catalogue structure, gated pricing and the compliance architecture an underwriter reads. If your checkout needs building as well as approving, start here.' },
    { slug: 'launch-support', title: 'Research Peptide Business Launch Support', description: 'Market entry, product selection, pricing architecture and compliance framework for new operators. Payment setup is one of the things worth sequencing properly in a launch.' },
    { slug: 'private-label', title: 'Private Label & White Label Research Peptides', description: 'If you are building a brand of your own, your payment arrangement and your brand presentation get underwritten together.' },
  ],
};

export default paymentProcessing;
