import type { ServiceContent } from './types';

const fulfillmentConsulting: ServiceContent = {
  slug: 'fulfillment-consulting',
  meta: {
    title: 'Research Compound Fulfillment Consulting for B2B Peptide Operators',
    description: 'Fulfillment operations consulting for US research compound operators at 50+ orders a month. Operations audit, SOPs, chain-of-custody and error reduction.',
    keywords: [
      'peptide fulfillment consulting',
      'research compound logistics',
      'chain of custody documentation peptides',
      'peptide fulfillment optimization',
      'research compound operations consulting',
      'wholesale peptide fulfillment systems',
      'peptide packaging protocols',
    ],
  },
  hero: {
    eyebrow: 'Operations',
    h1: 'Research Compound Fulfillment Consulting',
    subtitle: 'Somewhere past fifty orders a month, fulfillment stops being a task and becomes the thing that decides how fast you can grow. We review research compound fulfillment operations and rebuild them so they hold at higher volume, starting with an audit of what you actually do today, order by order. This is consulting, not outsourcing. Your team keeps running your operation, and we find what is breaking, design the fix, write the procedures and train the people who follow them. Built for US operators processing 50 or more orders a month.',
    ctaText: 'Discuss Fulfillment Consulting',
    ctaMsg: "Hi, I'm interested in Fulfillment Consulting for my research compound operation. Current volume: ",
  },
  intro: {
    heading: 'When Fulfillment Becomes the Constraint on Your Growth',
    body: [
      'Early on, fulfillment is somebody’s afternoon. One person knows where everything is, which client wants which configuration, and what still needs a certificate attached. It works because one head holds all of it.',
      'Volume breaks that. Operators tend to arrive here somewhere between fifty and a couple of hundred orders a month. That is the range where the old method stops holding and the new one has not been built yet. The specific number matters less than the symptom, and the symptom is always the same. Nothing is written down, so nothing can be handed over.',
      'Four patterns show up again and again. Knowledge that lives in one person, so nothing can be delegated because nothing exists in writing to delegate. Documentation assembled by hand, one order at a time, which is most of a job at twenty orders a day and two jobs by fifty. Errors you only hear about from clients, because without a count there is no error rate. And costs drifting upward faster than volume, from packaging specified for the worst case on every order and expedited service bought to cover a slow pick.',
      'None of these is a staffing problem, which is why hiring rarely fixes them. Another pair of hands on an undocumented process produces two people guessing instead of one.',
    ],
  },
  benefits: [
    {
      icon: 'ClipboardCheck',
      title: 'Chain-of-Custody Documentation Systems',
      description: 'We design the record that follows material from intake to the client’s door, so any shipment can be reconstructed months later from paperwork alone. A working system covers intake and lot assignment, storage location and conditions, every movement with the person who made it, the certificate tied to the lot rather than the order, pick and pack confirmation, and the outbound record.',
    },
    {
      icon: 'Package',
      title: 'Packaging Protocol Optimization',
      description: 'We review what you pack, how you pack it and what that costs per order. Protocols are then specified by product type and destination, rather than one worst-case standard applied to everything. Most operations at this stage are paying for packaging the shipment does not need, and occasionally under-packing one that did.',
    },
    {
      icon: 'Truck',
      title: 'Domestic Shipping Strategy',
      description: 'We examine carrier mix, service levels, dimensional weight and how your packaging choices interact with how carriers price. Reviewing those costs is a different thing from securing a lower rate, and who holds the carrier accounts is set during scoping.',
    },
    {
      icon: 'ShieldCheck',
      title: 'Quality Control Framework',
      description: 'Errors are cheapest to catch before a parcel is sealed, not after a client opens it. We design those checkpoints, and they go where the audit shows errors actually happen rather than spread evenly across the process. Designing a checkpoint is not the same as certifying your product, and product quality remains verified by laboratory testing rather than by a process document.',
    },
    {
      icon: 'Settings',
      title: 'Standard Operating Procedures',
      description: 'We write the procedures your team works from, in language they will actually follow, across the eight core fulfillment functions the framework treats as the documented minimum. An SOP is worth having because it survives the person who wrote it. Writing one does not guarantee anyone follows it, which is why implementation and training are separate steps.',
    },
    {
      icon: 'TrendingUp',
      title: 'Volume Scaling Architecture',
      description: 'We design the operation for roughly five times your current volume, so the next growth step does not require rebuilding what you just built. That is a design choice, not a prediction about your growth. What you get is a clear view of what changes at each volume step, and which constraint binds first when you reach it.',
    },
  ],
  howItWorks: [
    {
      number: '01',
      title: 'Operations Audit',
      description: 'We map your operation as it runs today, not as the process document says it runs, by following real orders end to end and timing what actually happens. The audit examines order intake and every manual re-entry, inventory records and lot assignment, the pick and pack path, how long documentation takes per order, dispatch cut-offs and carrier selection, error history and whether it was recorded anywhere countable, storage conditions and monitoring, and who is the only person who can perform each function.',
    },
    {
      number: '02',
      title: 'Bottleneck and Risk Identification',
      description: 'We rank what the audit found by what it costs you and how likely it is to bite. Impact then drives the sequence of fixes, rather than whichever problem is loudest. A bottleneck and a risk are different things. One limits throughput today, the other is fine until the week it is not, and documentation gaps are almost always risks rather than bottlenecks.',
    },
    {
      number: '03',
      title: 'Solution Architecture Design',
      description: 'We design the operation you are moving to, covering process flow, control points, record structure, storage and dispatch rules, and the technology that supports it. Whether an order management or warehouse system is justified depends on your volume and your error pattern. Plenty of operations at this stage do better by fixing the process first, and how far any implementation runs is set during scoping.',
    },
    {
      number: '04',
      title: 'SOP Development',
      description: 'We write the procedures, covering the eight core functions, in the form your team will use. Each one states who performs it, in what sequence, what gets confirmed and what to do when something is out of specification. Exception handling is the part most SOP sets omit and the part that gets used most.',
    },
    {
      number: '05',
      title: 'Implementation and Training',
      description: 'We work alongside your team while the new process goes live and train the people who run each function. Cross-coverage gets built so no function depends on one person. The framework treats two trained staff per function as the minimum. A procedure nobody has been trained on is a document, not a process.',
    },
    {
      number: '06',
      title: 'Performance Monitoring and Iteration',
      description: 'Monitoring continues for 30 to 60 days after implementation. We track the operation against the targets set during design, and adjust where reality disagrees with the plan. An engagement typically runs 4 to 8 weeks before this stage, depending on the size and complexity of your operation.',
    },
  ],
  comparisonTable: {
    heading: 'Signs You Need Fulfillment Consulting',
    rows: [
      { businessType: 'Order error rate above 2 percent', suitable: true, reason: 'This is the threshold the framework treats as a problem rather than noise. Above it, the cause is usually structural rather than individual.' },
      { businessType: 'Fulfillment coordination is consuming the founder or operations lead', suitable: true, reason: 'Time spent coordinating is the clearest sign the process exists in someone’s head rather than on paper.' },
      { businessType: 'Chain-of-custody records are inconsistent between orders', suitable: true, reason: 'Inconsistent records are a risk that stays invisible until a client or a reviewer asks for one you cannot produce.' },
      { businessType: 'Shipping and packaging costs rising faster than order volume', suitable: true, reason: 'Cost growing faster than volume means decisions are being made per order instead of by protocol.' },
      { businessType: 'Preparing for a significant volume increase', suitable: true, reason: 'Designing before the increase is far cheaper than rebuilding during it.' },
      { businessType: 'Under 50 orders a month', suitable: false, reason: 'Below this volume the work rarely pays back. Launch Support is the better starting point.' },
      { businessType: 'You want someone to run fulfillment for you', suitable: false, reason: 'That is outsourcing rather than consulting. Our dropshipping programme is where that sits.' },
    ],
  },
  technicalDeepDive: {
    heading: 'The Research Compound Fulfillment Framework',
    subheading: 'These are the targets the framework designs toward. They are design standards, not guarantees, and not claims about what any particular operation achieves',
    body: [
      'Lyophilized peptides in powder form hold their stability at -20°C for long-term storage and 4°C for shorter periods. Sustained exposure above 25°C ambient should be minimized. Moisture matters as much as heat, which is why repeated removal from cold storage causes more trouble than a single warm day in transit. Whether a shipment needs cold packs is a decision per lane and per season rather than a fixed hour count, because transit time, destination climate and the time a parcel sits before collection all change the answer. That rule gets set with you during design, rather than one number applied everywhere.',
      'Every outbound order carries three documents: the certificate of analysis for the lot, a packing list and a compliance declaration. Generating those by hand is what makes documentation the first thing to break at volume. The design question is how much of it the system produces without someone assembling it.',
      'The framework targets an outbound error rate below 0.5 percent of total orders, and treats anything above 2 percent as a structural problem to diagnose. Those are the design thresholds we work to, not an industry survey result.',
      'One thing worth knowing about the cycle-time target. Our own dropshipping operation publishes a dispatch window of 1 to 2 business days, which is the same target this framework sets. The numbers below are the ones we run to, not numbers written for a web page.',
    ],
    statsTable: [
      { label: 'Order cycle time', value: 'Under 2 business days, processing to dispatch' },
      { label: 'Outbound error rate', value: 'Under 0.5 percent of total orders' },
      { label: 'Documentation per outbound order', value: 'Certificate of analysis, packing list, compliance declaration' },
      { label: 'Carrier on-time performance', value: '95 percent or better, domestic ground or priority' },
      { label: 'Replacement and reshipment cost', value: 'Under 1.5 percent of revenue' },
      { label: 'SOP coverage', value: 'All 8 core fulfillment functions documented' },
      { label: 'Staff cross-training', value: 'Minimum 2 trained staff per function' },
      { label: 'Volume design headroom', value: 'Approximately 5x current volume' },
    ],
  },
  trustSection: {
    heading: 'Operational Expertise Grounded in Research Compound Supply Chain Experience',
    points: [
      'Research compound handling. Lyophilized storage, moisture control and temperature excursion response, rather than generic warehousing practice.',
      'Certificate and lot documentation. How a certificate ties to a lot and travels with an order. We design the record; the laboratory testing behind it stays separate work.',
      'Research-use-only operational boundaries. Fulfillment processes and client-facing documentation that stay inside research-use positioning. This is operational design, not legal advice, and it does not replace your counsel.',
      'Chain-of-custody record design. Building a trail that reconstructs after the fact. We improve traceability records; no record system guarantees a regulatory outcome.',
      'Carrier and packaging economics for small parcels. Dimensional weight, service level and protocol design for this product type.',
      'Procedure writing for small teams. Procedures a four-person operation will follow, rather than documents written for a workforce you do not have.',
    ],
  },
  faqs: [
    { q: 'What is research compound fulfillment consulting?', a: 'It is an operational review and rebuild of how your business receives, documents, packs and ships research compounds. We audit the operation, identify what limits it, design the fix, write the procedures and train your team. The distinction worth holding onto is that this is consulting rather than outsourcing. Your staff keep running your operation. If you would rather hand fulfillment to someone else entirely, that is our dropshipping programme, not this.' },
    { q: 'What volume level makes fulfillment consulting worthwhile?', a: 'We recommend it for operators processing 50 or more orders a month. Below that, the problems are usually small enough to solve by tidying up the process yourself, and the engagement cost is hard to justify. Above it, the cost of an undocumented operation starts compounding. Volume is not the only factor, though. An operation at 40 orders a month preparing to triple is a better candidate than one sitting flat at 60.' },
    { q: 'What does a chain-of-custody documentation system include?', a: 'It records material from intake to delivery so any shipment can be reconstructed later. A complete system covers intake and lot assignment, storage location and conditions, and every internal movement with the person who made it. It also covers the certificate tied to the lot, pick and pack confirmation, and the outbound record. Test yours by picking an order from several months ago and proving what shipped, from which lot, handled by whom. If that takes more than a few minutes, there is a gap.' },
    { q: 'How do you handle cold-chain requirements during fulfillment?', a: 'We set the rule with you rather than applying a single threshold. Lyophilized powder is more tolerant than people expect, holding at -20°C long term and 4°C short term. Moisture is a bigger risk than a warm day in transit. Whether a given shipment needs cold packs depends on the lane, the season, the destination climate and how long the parcel sits before collection. We design that decision rule during the engagement.' },
    { q: 'Can you help us reduce our per-order shipping costs?', a: 'We review them, which is not the same as securing you a lower rate. The review covers carrier mix, service levels, dimensional weight and how your packaging interacts with carrier pricing. That last one is where most of the recoverable cost sits at this volume. Who holds the carrier accounts, and whether any negotiation happens on them, is set during scoping. Raise it on the first call if it matters to you.' },
    { q: 'What are Standard Operating Procedures and why do they matter?', a: 'They are written procedures for each fulfillment function. Each states who does what, in what order, what gets confirmed, and what to do when something is out of specification. They matter because they outlast the person who wrote them. An operation running on one person’s memory cannot delegate, cannot train and cannot tell whether a mistake was a slip or a design flaw. Writing an SOP does not make anyone follow it, which is why training is a separate stage.' },
    { q: 'How long does a fulfillment consulting engagement typically take?', a: 'Typically 4 to 8 weeks, depending on the size and complexity of your operation, followed by 30 to 60 days of performance monitoring. The audit is front-loaded because everything after it depends on what it finds. We do not set the stage-by-stage timetable before the audit. An operation with nothing documented needs a different sequence from one whose procedures are simply out of date.' },
    { q: 'Do you work on-site or can this be done remotely?', a: 'Both are possible, and which applies to your engagement is confirmed during scoping. Some of the audit benefits from someone standing in the room watching a pick happen. The gap between the documented process and the real one is usually visible rather than reportable. Record review, design work and SOP writing are all remote-friendly.' },
    { q: 'Can you help us build fulfillment technology integrations such as software, OMS or WMS?', a: 'We assess whether one is justified and recommend what fits, which is a different thing from building or integrating it. Plenty of operations at 50 to 200 orders a month get more from fixing the process than from buying a system. A system laid over a broken process usually preserves the break. If implementation support is what you need, say so at scoping so the boundary is set in writing.' },
    { q: 'What metrics should we be tracking to measure fulfillment performance?', a: 'Five cover most of it. Order cycle time from receipt to dispatch. Outbound error rate as a share of total orders. Packaging and shipping cost per order. Carrier on-time performance. Certificate issuance cycle time. The error rate is the one most operations lack. Missing it, you cannot distinguish a bad week from a trend, or tell whether a change you made worked.' },
    { q: 'How do you handle staff training as part of the engagement?', a: 'Training runs during implementation rather than after it, alongside the people who will operate each function. The framework treats two trained staff per function as the minimum, because single-person coverage is how an operation loses accuracy the week someone takes leave. We train your team and build the cross-coverage. Whether they follow the procedure afterwards is a management matter, and we are straightforward about that boundary.' },
    { q: 'What happens if we experience a compliance review or audit after working with you?', a: 'Documented procedures and complete chain-of-custody records are easier to present than reconstructed ones, which is the practical benefit of the work. We do not guarantee any regulatory, client or business audit outcome, and nothing in this engagement is legal or regulatory advice. Those questions belong with qualified counsel. What we provide is the operational record and the procedures behind it.' },
    { q: 'Can you help us design a quality control process from scratch?', a: 'Yes, and starting from nothing is often easier than correcting checkpoints placed by guesswork. We put controls where the audit shows errors actually occur, which is rarely spread evenly across the process. Designing a checkpoint is not the same as certifying your product. We build the control and your team operates it, while product quality itself stays a matter for laboratory testing.' },
    { q: 'How do we know if our current fulfillment cost is competitive?', a: 'We benchmark your cost per order during the audit, split into packaging, carrier, labour and documentation time. A single blended figure hides where the money goes. Most operations are surprised by the documentation line, since hand-assembled paperwork is labour that never appears in a shipping invoice. What we can tell you is how your structure compares with the targets this framework designs to, not what any named competitor pays.' },
    { q: 'Is there ongoing support available after the consulting engagement concludes?', a: 'Performance monitoring runs 30 to 60 days past implementation as part of the engagement. Support beyond that window is available, and the form it takes is agreed case by case rather than sold as a fixed package here. Raise it during scoping if you want it defined in the original agreement, since it is easier to scope upfront than to add later.' },
  ],
  relatedServices: [
    { slug: 'dropshipping', title: 'Peptide Dropshipping Program', description: 'Would rather someone else fulfilled the orders? We hold the stock, pack it under your brand and ship direct to your client. That is outsourcing rather than consulting, and it suits an operator who does not want an operation at all.' },
    { slug: 'sales-distribution', title: 'B2B Sales & Distribution Development', description: 'For operators whose constraint is demand rather than dispatch, covering territory, partner structure and pipeline.' },
    { slug: 'private-label', title: 'Private Label & White Label Research Peptides', description: 'Branded product manufactured and packaged under your name, with the certificate issued under your product line.' },
  ],
};

export default fulfillmentConsulting;
