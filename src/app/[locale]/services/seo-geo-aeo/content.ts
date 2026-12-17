/**
 * Bilingual copy for /services/seo-geo-aeo.
 *
 * The Spanish is a translation of the English, not a different argument: every claim,
 * hedge, dated citation and refusal in `en` carries over to `es` unchanged in meaning.
 *
 * Inline links are written as [label](/href) and rendered through renderInlineLinks with
 * one shared `seen` Set per page render, so no destination is ever linked twice.
 */

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h3'; text: string };

export interface Section {
  eyebrow: string;
  title: string;
  blocks: Block[];
}

export interface PageCopy {
  meta: { title: string; description: string; keywords: string[] };
  breadcrumb: { services: string; current: string };
  hero: { eyebrow: string; h1: string; intro: string[] };
  sections: Section[];
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  closing: { title: string; blocks: Block[] };
  cta: { whatsapp: string; email: string; waMessage: string };
  schema: {
    serviceName: string;
    serviceDescription: string;
    audience: string;
    catalogName: string;
    catalogItems: string[];
    home: string;
  };
}

const en: PageCopy = {
  meta: {
    title: 'Peptide SEO, GEO and AEO Services for RUO Brands | 99 Purity',
    description:
      'Specialist peptide SEO, GEO and AEO for RUO brands in the US. Technical, content, schema and AI visibility measurement, priced after an audit of your site.',
    keywords: [
      'peptide SEO',
      'peptide SEO services',
      'peptide SEO agency',
      'SEO for peptide companies',
      'peptide website SEO',
      'research peptide SEO',
      'generative engine optimization',
      'answer engine optimization',
      'AI search optimization agency',
      'AI visibility measurement',
    ],
  },
  breadcrumb: { services: 'Services', current: 'Peptide SEO, GEO and AEO' },
  hero: {
    eyebrow: 'Search and AI Visibility',
    h1: 'Peptide SEO, GEO and AEO for Research Brands',
    intro: [
      'Search and AI visibility for research-use-only peptide brands in the United States. We handle technical SEO, content, schema and entity work, and we measure whether AI assistants actually cite you. We run a research peptide catalog ourselves, so the category is not new to us.',
      'Scope is priced after we audit your site. Send us the address and we will tell you what needs work, and what we would leave alone for now.',
    ],
  },
  sections: [
    {
      eyebrow: 'Scope',
      title: 'What peptide SEO, GEO and AEO covers',
      blocks: [
        { t: 'p', text: 'Three audiences read your website. Classic search engines, generative AI systems, and answer engines that reply in a sentence instead of a list. The work that serves all three overlaps far more than most agencies admit.' },
        { t: 'h3', text: 'Search engines' },
        { t: 'p', text: 'This is the familiar part. Can Google reach your pages, understand them, and match them to what someone typed. It covers crawling, indexing, site structure, internal links, page content and search intent.' },
        { t: 'h3', text: 'Generative engines' },
        { t: 'p', text: 'Tools like ChatGPT, Perplexity and Google’s AI surfaces build answers from sources. Generative engine optimization is the work of being a clear, well-defined, retrievable source. You influence eligibility. You do not control the output.' },
        { t: 'h3', text: 'Answer engines' },
        { t: 'p', text: 'Some systems return one direct answer. Answer engine optimization means putting plain answers next to the questions that raise them, with structure a machine can lift cleanly.' },
        { t: 'p', text: 'The honest summary is that these are three audiences for one body of work. We treat them that way.' },
        { t: 'p', text: 'That matters commercially, because it decides what you should pay for. A provider selling you SEO, then GEO, then AEO as three products is usually selling one body of work three times. The foundations are shared. The reporting is what differs.' },
      ],
    },
    {
      eyebrow: 'The Constraint',
      title: 'Why research peptide sites are harder to rank',
      blocks: [
        { t: 'p', text: 'Most SEO advice assumes you can write freely about what your product does. Research peptide brands cannot. That single constraint changes nearly every decision.' },
        { t: 'h3', text: 'The content constraint' },
        { t: 'p', text: 'A research-use-only catalog has to describe compounds without describing outcomes. Say too little and the page cannot rank for anything. Say too much and you have written a health claim.' },
        { t: 'p', text: 'The line is narrower than people expect. A compound described as a powerful healing promoter reads as research language to a chemist. To an ad reviewer or a search quality rater, it reads as a benefit claim. We write to the stricter reading.' },
        { t: 'h3', text: 'Category sprawl' },
        { t: 'p', text: 'Peptide catalogs grow fast. Every compound needs a page, every page needs a reason to exist, and categories built around outcome areas quietly import claims into your URL structure.' },
        { t: 'p', text: '[Our own catalog](/products) pairs every compound page with a research companion page. That structure came from the same problem you have. Each compound needs real depth, without repeating the same thin paragraph a hundred times.' },
        { t: 'h3', text: 'The trust deficit' },
        { t: 'p', text: 'This category carries a legitimacy problem that has nothing to do with your business. Buyers search for whether suppliers are real, not just for the products themselves. Documentation, certificates, clear ownership and plain answers do more for rankings here than they would in most industries.' },
        { t: 'p', text: 'You can see it in the search results themselves. Alongside commercial searches for peptide suppliers, people ask [which companies are legitimate](/blog/how-to-verify-a-peptide-supplier). Related searches point toward forums, where people look for unfiltered opinion. Any content plan that ignores those questions is ignoring the biggest one.' },
      ],
    },
    {
      eyebrow: 'Foundation',
      title: 'Technical SEO and site architecture',
      blocks: [
        { t: 'p', text: 'Nothing else works if the foundation is broken. Peptide website SEO starts here, with the parts of a site that decide whether anything else can rank. This is unglamorous, measurable work, and it comes first.' },
        { t: 'h3', text: 'Crawling and indexing' },
        { t: 'p', text: 'We check what search engines and AI crawlers can actually reach. That means robots directives, sitemap accuracy, server responses, redirect chains and pages that return a 404 while still being linked.' },
        { t: 'p', text: '[Our own robots file](/robots.txt) names the AI crawlers we allow, including GPTBot, ClaudeBot, PerplexityBot, Google-Extended and anthropic-ai. You can open it and read it. Allow-listing is the control that actually governs crawler access, and it takes minutes to configure.' },
        { t: 'p', text: 'We also check the parts of a site that should stay out of the index, such as admin paths, API routes and build assets. Blocking the wrong directory can remove pages you wanted ranked, and leaving the right one open wastes crawl budget on files nobody searches for.' },
        { t: 'h3', text: 'URLs and canonicals' },
        { t: 'p', text: 'Flat, readable URLs. One canonical version of every page. No parameter variants competing with each other for the same term.' },
        { t: 'p', text: 'Filters and duplicated category paths can create competing versions without anyone noticing. We find those before they become an indexing problem.' },
        { t: 'h3', text: 'Internal linking at catalog scale' },
        { t: 'p', text: 'A hundred product pages with no internal links between them is a hundred orphans. We build linking that reflects how compounds actually relate, so authority reaches the pages you care about.' },
        { t: 'p', text: 'We also check that existing links resolve. Broken anchors and links pointing at pages that no longer exist are common, and they are invisible until someone looks.' },
      ],
    },
    {
      eyebrow: 'Content',
      title: 'Content for product, category and research pages',
      blocks: [
        { t: 'p', text: 'Content work here is less about writing more and more about writing the right thing in the right place.' },
        { t: 'h3', text: 'Product pages' },
        { t: 'p', text: 'Each compound page needs enough substance to answer what a searcher asked, inside research-use-only limits. Sequence, form, purity, documentation, handling and storage all belong there. Outcome promises do not.' },
        { t: 'h3', text: 'Category pages' },
        { t: 'p', text: 'Categories are where intent lives. A category page should explain what groups these compounds together and who buys them, rather than listing products under a heading and stopping.' },
        { t: 'h3', text: 'Editorial and research content' },
        { t: 'p', text: '[Supporting articles](/blog) are where you earn the right to rank for the questions buyers ask before they buy. Depth matters more than volume.' },
        { t: 'p', text: 'We audit existing libraries before adding to them. A blog can hold strong long-form articles and thin templated ones side by side, and the thin ones weigh on the whole section. Fixing what exists usually beats publishing more.' },
        { t: 'p', text: 'We also map articles to where a buyer sits. Someone [comparing two compounds](/blog/spps-vs-lpps-vs-hybrid-peptide-synthesis) needs a different page from someone checking whether a supplier is real. Both need a different page again from someone looking up storage conditions. Articles that try to serve all three usually serve none.' },
      ],
    },
    {
      eyebrow: 'Machine Readable',
      title: 'Schema, entities and machine-readable files',
      blocks: [
        { t: 'p', text: 'This is the layer most peptide sites skip, and it is the layer AI systems lean on hardest. It is also the part of our work you can verify yourself in about a minute.' },
        { t: 'h3', text: 'Structured data' },
        { t: 'p', text: 'Schema markup tells a machine what a page is rather than making it guess. We implement Organization, Product, Service, Breadcrumb, Article and FAQ types where each genuinely applies.' },
        { t: 'p', text: 'Our own site emits Organization, Product, Service, Breadcrumb, FAQ and [glossary term markup](/glossary) across page types. We do not publish an aggregate rating, because inventing one breaks Google’s structured data policy.' },
        { t: 'h3', text: 'Entity consolidation' },
        { t: 'p', text: 'Search and AI systems want to know what your brand is as an entity, not just what your pages say. That means consistent naming, a single canonical description, and identifiers that connect your schema nodes to each other.' },
        { t: 'p', text: 'We will be straight about this one. Our own service pages emit separate schema blocks with no shared identifiers between them. That is on our list to fix. We would rather tell you that than imply the work is finished.' },
        { t: 'p', text: 'For a catalog site this is worth real money. Identifiers let you state once that your brand, your service pages and your product pages belong to the same organization. Without them, a machine has to work it out from similar-looking text.' },
        { t: 'h3', text: 'What llms.txt does and does not do' },
        { t: 'p', text: 'An llms.txt file gives AI systems a plain summary of your site. [We publish one](/llms.txt), and you can read it.' },
        { t: 'p', text: 'What we will not tell you is that it drives AI visibility. A Google staff member at a Search Central event in July 2025 was reported as saying Google does not support llms.txt. The same report said Google has no plans to support it. John Mueller was separately reported as saying no AI system was using it at the time. Some server-log evidence suggests OpenAI fetches it, though that evidence is unverified.' },
        { t: 'p', text: 'Those are reported statements from 2025, not Google policy documents. We publish the file because it is cheap and harmless. We do not sell it as a strategy.' },
      ],
    },
    {
      eyebrow: 'GEO',
      title: 'Generative engine optimization',
      blocks: [
        { t: 'p', text: 'Generative engine optimization is the newest part of this work and the part with the most noise around it. Here is what we think is defensible.' },
        { t: 'h3', text: 'What the work actually influences' },
        { t: 'p', text: 'AI systems build answers from sources they can retrieve, parse and trust. You can make your site easier to retrieve, clearer to parse, and more obviously credible. You can be consistent about who you are across every page and every external mention. You can publish material worth citing.' },
        { t: 'p', text: 'That is real work with a real effect on eligibility. Most of it is also just good SEO, which is the uncomfortable part for anyone selling GEO as a separate product.' },
        { t: 'p', text: 'At the same July 2025 event, Google’s position was reported as simple. Normal SEO practice is what gets content into AI Overviews, and no separate discipline is required. We think that is broadly right, and we would rather agree with it openly than sell around it.' },
        { t: 'h3', text: 'What nobody controls' },
        { t: 'p', text: 'No agency controls whether ChatGPT, Gemini, Perplexity or AI Overviews mention your brand in a given answer. The systems change weekly, the outputs vary between users, and none of them publish a ranking mechanism.' },
        { t: 'p', text: 'Anyone promising citations is promising something they cannot deliver. We will tell you what we did, what moved, and what we cannot attribute.' },
        { t: 'p', text: 'This is also why we measure. If nobody controls the output, the only responsible thing is to track it honestly. That includes reporting the months where the tracking shows very little.' },
      ],
    },
    {
      eyebrow: 'AEO',
      title: 'Answer engine optimization',
      blocks: [
        { t: 'p', text: 'Answer engines reward content that answers the question directly and is structured well enough to lift.' },
        { t: 'h3', text: 'Direct answers near their questions' },
        { t: 'p', text: 'The pattern is simple. Ask the question as a heading, answer it in the first sentence beneath, then add the detail. No throat-clearing before the answer arrives.' },
        { t: 'p', text: 'We apply this across product, category and article pages, and not just in an FAQ block at the bottom. An answer buried in the fourth paragraph of a product page is an answer a machine will probably miss.' },
        { t: 'h3', text: 'FAQ markup after May 2026' },
        { t: 'p', text: 'This matters and most agencies have not updated their pitch. Google’s structured data changelog records that the FAQ rich result feature is no longer shown in Google Search results, following an announcement in May 2026. It had already been restricted in September 2023 to well-known authoritative government and health sites.' },
        { t: 'p', text: 'So FAQ markup no longer wins you a rich result. It still helps machines understand which text answers which question, which matters for AI systems that parse your page. Both halves are true, and an agency quoting you for FAQ rich results in 2026 is quoting for something that no longer exists.' },
        { t: 'p', text: 'One more thing we check. FAQ answers often contradict the page they sit on, and the FAQ answer is usually the one a machine extracts. We audit what your page already asserts before we add anything to it.' },
      ],
    },
    {
      eyebrow: 'Measurement',
      title: 'Measuring AI visibility with prompt sets',
      blocks: [
        { t: 'p', text: 'If AI visibility is part of the brief, it has to be measured. Otherwise it is a line on an invoice with no number attached. Any AI search optimization agency should be able to tell you how it will do that.' },
        { t: 'h3', text: 'What a prompt set tracks' },
        { t: 'p', text: 'We define a set of questions that a real buyer in your category would ask an AI assistant. We run them on a schedule, record whether your brand appears, whether it is cited as a source, and what the answer says about you.' },
        { t: 'p', text: 'The method and cadence are set during the audit, because they depend on your category, your competitors and where you start. We will put them in writing before work begins rather than describe them loosely now.' },
        { t: 'h3', text: 'What it cannot prove' },
        { t: 'p', text: 'A prompt set is a measurement instrument. It is not a ranking system, and movement in it is not proof that a specific action caused the movement.' },
        { t: 'p', text: 'What it does give you is a baseline and a trend, where most brands have neither. It also gives you an early read on whether AI systems describe your business correctly.' },
      ],
    },
    {
      eyebrow: 'Earned Coverage',
      title: 'Digital PR and earned mentions',
      blocks: [
        { t: 'p', text: 'AI systems weigh what other credible sites say about you, not just what you say about yourself. Brand mentions, trade coverage and genuine industry references all contribute.' },
        { t: 'p', text: 'We plan this work and identify realistic targets in your category. We are specific about scope during the audit, because outreach results depend on what you have that is worth covering.' },
        { t: 'p', text: 'What earns coverage in this category is usually not a product announcement. It is data nobody else has, a clear explanation of something the trade finds confusing, or a position on a regulatory change that affects buyers. We help you work out which of those you can credibly offer.' },
        { t: 'p', text: 'We will not name publications as partners or imply relationships that do not exist. If someone shows you a logo wall, ask what the relationship actually is. The same applies to us, which is why there is no logo wall on this page.' },
      ],
    },
    {
      eyebrow: 'Compliance',
      title: 'Keeping research-use-only content intact',
      blocks: [
        { t: 'p', text: 'Research peptide SEO has one rule that general SEO does not. The work has to leave [your compliance position](/compliance) exactly where it was. Growth that creates a claims problem is not growth.' },
        { t: 'h3', text: 'Mechanism copy that reads as an outcome' },
        { t: 'p', text: 'The common failure is not a missing disclaimer. It is research-framed mechanism copy that reads as a benefit to anyone outside the lab.' },
        { t: 'p', text: 'We review product and category language with that in mind. Strong disclaimers at the bottom of a page do not neutralize a benefit claim in the middle of it.' },
        { t: 'h3', text: 'Documentation as a ranking asset' },
        { t: 'p', text: '[Certificates](/blog/how-to-read-coa-for-peptides), purity data, handling guidance and sourcing detail are the content buyers actually want in this category. They also happen to be the content least likely to create a claims problem.' },
        { t: 'p', text: 'We treat documentation as a ranking asset rather than an attachment. We check specifically for dosing arithmetic and administration guidance sitting under a research-use-only header. It turns up on live sites, often added years earlier by someone acting in good faith. Those pages need fixing before they need promoting.' },
        { t: 'p', text: 'This is content integrity work, not legal advice. Ad wording and listing policy review sit with our compliance consulting service.' },
      ],
    },
    {
      eyebrow: 'Process',
      title: 'How an engagement runs',
      blocks: [
        { t: 'p', text: 'Every engagement starts with an audit. We look at crawling, indexing, structure, content, schema, existing rankings and current AI visibility. Then we tell you what we found and what it would take to fix.' },
        { t: 'p', text: 'From there the work runs in stages, foundation first, because content built on a broken foundation does not hold. Technical access comes before structure, and structure comes before content. Measurement is set up before the content work starts, so there is something to compare against later. You get the audit findings whether or not you continue with us.' },
        { t: 'p', text: 'We also tell you what we think is not worth doing. We tell you which fixes we think carry most of the available gain, and which refinements can wait until later.' },
        { t: 'p', text: 'We confirm team, reporting format and cadence in writing at the start of the engagement. Promising a pattern here that may not match your scope would help nobody.' },
      ],
    },
    {
      eyebrow: 'Deliverables',
      title: 'What you receive',
      blocks: [
        { t: 'p', text: 'Peptide SEO services are often sold as a list of nouns, so here is ours in plain terms. The confirmed scope covers technical and on-page SEO, content strategy, and schema and entity work. It also covers generative and answer engine optimization, AI visibility measurement against a defined prompt set, and planning for legitimate digital PR.' },
        { t: 'p', text: 'What that produces in practice is an audit with findings and priorities, then implementation work against those priorities. Reporting separates what we did from what moved.' },
        { t: 'p', text: 'That separation is deliberate. Search results move for reasons nobody controls, including algorithm updates and competitor activity. A report that presents every change as a result of the retainer is not telling you much.' },
        { t: 'p', text: 'The detailed deliverables list is confirmed with you during scoping, because it depends on what your audit turns up. We would rather hand you an accurate list later than a generic one now.' },
      ],
    },
    {
      eyebrow: 'Pricing',
      title: 'What it costs',
      blocks: [
        { t: 'p', text: 'We publish no price here, and that is deliberate rather than coy. We price scope after we have looked at your site.' },
        { t: 'h3', text: 'What the price depends on' },
        { t: 'p', text: 'Catalog size is the biggest factor. A twenty-compound catalog and a two-hundred-compound catalog are different projects. After that it is the state of your technical foundation. Then how much existing content needs fixing rather than adding, whether schema exists at all, and whether AI visibility measurement is in scope.' },
        { t: 'p', text: 'One thing we will say about the market. Published monthly ranges in this niche run wide, and a range on a website tells you nothing about what your site needs. The useful number is the one that comes after somebody has looked.' },
        { t: 'p', text: 'Send us your site address and we will tell you what band of work it needs and what it would involve. You will get a figure before you commit to anything.' },
      ],
    },
    {
      eyebrow: 'Due Diligence',
      title: 'How to judge a peptide SEO agency',
      blocks: [
        { t: 'p', text: 'This category attracts providers who are hard to check. Here is what we think a buyer should look for, applied to us as much as anyone.' },
        { t: 'h3', text: 'Questions worth asking any agency' },
        { t: 'p', text: 'Who is the legal entity behind the business, and where is it registered. Is there a real address and a working phone number. Who will do the work, and can you speak to them.' },
        { t: 'p', text: 'Ask what proof they have, and then look at whether the proof matches the claim. A typical-result figure with no client named behind it is not proof. Neither is a revenue number you cannot trace.' },
        { t: 'p', text: 'Ask what they will not promise. Any agency that will not say the words “we cannot guarantee a ranking” is telling you something.' },
        { t: 'p', text: 'Ask how they will measure AI visibility, and listen for whether the answer contains a method or an adjective.' },
        { t: 'p', text: 'Ask who owns the work if you leave. Your analytics, your search console, your content and your schema should all stay with you. An agency that treats access as leverage is a risk to your business.' },
        { t: 'p', text: 'For our part, our phone number is published in our llms.txt file, at +1 (843) 330-7365. We have no client results to show you for this service, because it is new. We would rather say that than borrow someone else’s numbers.' },
      ],
    },
    {
      eyebrow: 'Fit',
      title: 'Who this is for, and who it is not for',
      blocks: [
        { t: 'p', text: 'We do SEO for peptide companies operating under research-use-only terms in the United States. Wholesale accounts, independent brands, catalog operators and [new entrants](/services/launch-support) are all eligible. You do not need an existing account with us.' },
        { t: 'p', text: 'It is not for anyone selling peptides for human consumption, making therapeutic claims, or looking for help positioning a product as a treatment. We will decline that work, and so should anyone else.' },
        { t: 'p', text: 'We also turn down work where search is not the problem. If your site cannot take an order, or your documentation is not ready for the buyers you want, traffic will not fix that. We will say so.' },
      ],
    },
  ],
  faq: {
    eyebrow: '(FAQ)',
    title: 'Questions buyers ask',
    items: [
      { q: 'Is there an SEO agency that specializes in research peptide companies', a: 'Yes. This is one. We work only with research-use-only peptide businesses in the United States, and we run a research peptide catalog ourselves. That means we already know the content constraints, the category structures and the documentation expectations before we start. We are not a general agency adding a vertical to a list.' },
      { q: 'How is peptide SEO different from SEO for other ecommerce sites', a: 'The mechanics are the same. The constraint is not. Most ecommerce sites can describe what a product does for the buyer, which is where commercial search intent usually lives. A research-use-only catalog cannot, so rankings have to be built from sequence detail, documentation, handling guidance, sourcing information and genuine research context instead. Category architecture is also harder, because outcome-shaped categories import claims into your URLs.' },
      { q: 'What is included in a peptide SEO, GEO and AEO service', a: 'Technical and on-page SEO, content strategy, and schema and entity work. Also generative and answer engine optimization, AI visibility measurement against a defined prompt set, and planning for legitimate digital PR. The detailed deliverables are confirmed during scoping, because they depend on what the audit finds. A twenty-page site and a two-hundred-page catalog need different work in different orders.' },
      { q: 'Is GEO different from SEO', a: "Partly, and less than most people selling it suggest. Generative engine optimization focuses on being a clear, retrievable, credible source that AI systems can use. In practice most of that work is technical accessibility, entity clarity and content quality, which is SEO. At a Google event in July 2025, Google's position was reported as being that normal SEO practice is what gets content into AI Overviews. We think that is broadly correct." },
      { q: 'Is AEO different from GEO', a: 'They overlap. Answer engine optimization is about the shape of your content. That means direct answers placed next to the questions that raise them, in a structure a machine can lift. Generative engine optimization is broader and covers whether you are a credible, retrievable source at all. One is mostly formatting and clarity. The other is mostly trust and accessibility.' },
      { q: 'Can a research peptide website appear in AI-generated answers', a: 'It can. Eligibility comes from being crawlable, clearly defined as an entity, and useful enough to cite. Research-use-only content is not excluded from AI answers, though compounds with regulatory sensitivity often return cautious, heavily caveated responses. What we can influence is whether you are a source the system can find and parse. What appears in any given answer is not ours to promise.' },
      { q: 'Can a peptide brand get cited by ChatGPT', a: 'Sometimes, and nobody can promise it. Citation depends on whether the system retrieves your page and finds a clear answer in it. It also depends on whether your site is treated as credible for that question. Clear structure, consistent entity information and genuinely useful documentation all improve the odds. Anyone quoting you for guaranteed citations in a named assistant is selling something they do not control.' },
      { q: 'Does llms.txt help with AI search visibility', a: 'We publish one and you can read it, so we are not against it. The honest answer is that the evidence is thin. At a Google Search Central event in July 2025, a Google staff member was reported as saying Google does not support llms.txt. John Mueller was separately reported as saying no AI system was using it at the time. Some unverified server-log evidence suggests OpenAI fetches it. We publish it because it costs almost nothing. We do not treat it as a visibility strategy.' },
      { q: 'What does schema markup do now that FAQ rich results are gone', a: "Schema tells a machine what a page is instead of making it infer. Google's structured data changelog records that the FAQ rich result feature is no longer shown in Google Search results. That followed a May 2026 announcement. The feature had already been limited to well-known authoritative government and health sites in September 2023. So FAQ markup no longer earns that visual result. It still helps machines map answers to questions, which matters for AI systems reading your page, and other schema types still drive real search features." },
      { q: 'How is AI visibility measured', a: 'With a defined set of prompts, run on a schedule, recording whether your brand appears, whether it is cited, and how it is described. That sits alongside Search Console data rather than replacing it. The prompt set, the engines covered and the cadence are agreed during the audit, because they depend on your category and your starting point. A prompt set gives you a baseline and a trend. It does not prove causation.' },
      { q: 'How much does peptide SEO cost', a: 'We price scope after auditing your site, so there is no figure on this page. Cost is driven mainly by catalog size and the state of your technical foundation. After that, how much content needs fixing rather than adding, and whether AI visibility measurement is in scope. Send us your site address and we will tell you what the work involves and what it costs before you commit.' },
      { q: 'How long does SEO take to work', a: 'It depends on where you start, and anyone giving you a month number without seeing your site is guessing. Technical fixes can show up in indexing within weeks. Content and authority work takes longer. A site with no schema, broken internal links and thin product pages has more ground to make up than one with sound foundations. We will tell you what we expect to move first, and we will not put a date on a ranking.' },
      { q: 'How can I tell whether a peptide SEO agency is legitimate', a: 'Check the things that are checkable. A named legal entity, a registered address, a working phone number, and people you can actually speak to. Then test whether their proof matches their claims, because a typical-result figure with no client behind it is marketing, not evidence. Ask what they refuse to promise. An agency that will not say it cannot guarantee rankings is the one to be careful with.' },
      { q: 'What should my business have ready before starting', a: 'Access to your site and your analytics, including Search Console, plus whoever can approve content changes. A current product list with documentation status is useful, as is any record of what you have already tried. If your compliance position has ever been reviewed by counsel, tell us what the boundaries are. None of this needs to be tidy before you contact us.' },
    ],
  },
  closing: {
    title: 'Related services and next step',
    blocks: [
      { t: 'p', text: 'Peptide websites are built in our [website development service](/services/website-development), where technical SEO is handled during the build. Ongoing search work is this engagement. [Advertising](/services/peptide-advertising) and [payment processing](/services/payment-processing) for research peptide brands are covered separately, and compliance consulting handles ad wording and listing policy review.' },
      { t: 'p', text: 'If you want to know what your site needs, send us the address and one line about your business. We will come back with what we found, in plain language, with the things worth fixing first at the top.' },
      { t: 'p', text: 'If you are not sure which side of the research-use-only line your content sits on, ask us before you spend money on search.' },
    ],
  },
  cta: {
    whatsapp: 'Message us on WhatsApp',
    email: 'Email sales@99puritywholesale.com',
    waMessage: "Hi, I'd like to ask about SEO, GEO and AEO for my research peptide site. My website address: ",
  },
  schema: {
    serviceName: 'Peptide SEO, GEO and AEO',
    serviceDescription:
      'Search and AI visibility for research-use-only peptide brands in the United States. Technical SEO, content, schema and entity work, generative and answer engine optimization, and AI visibility measurement against a defined prompt set. Scope is priced after an audit of the site.',
    audience: 'Research use only peptide brands and catalog operators in the United States',
    catalogName: 'Peptide SEO, GEO and AEO scope',
    catalogItems: [
      'Technical and on-page SEO',
      'Content strategy for product, category and research pages',
      'Schema, entity and machine-readable file work',
      'Generative engine optimization',
      'Answer engine optimization',
      'AI visibility measurement against a defined prompt set',
      'Planning for legitimate digital PR',
    ],
    home: 'Home',
  },
};

const es: PageCopy = {
  meta: {
    title: 'Servicios de SEO, GEO y AEO de Péptidos para Marcas RUO | 99 Purity',
    description:
      'SEO, GEO y AEO especializado en péptidos para marcas RUO en EE. UU. Trabajo técnico, de contenido, de schema y medición de visibilidad en IA, presupuestado tras auditar su sitio.',
    keywords: [
      'SEO de péptidos',
      'servicios de SEO de péptidos',
      'agencia de SEO de péptidos',
      'SEO para empresas de péptidos',
      'SEO para webs de péptidos',
      'SEO de péptidos de investigación',
      'optimización para motores generativos',
      'optimización para motores de respuesta',
      'agencia de optimización para búsqueda con IA',
      'medición de visibilidad en IA',
    ],
  },
  breadcrumb: { services: 'Servicios', current: 'SEO, GEO y AEO de Péptidos' },
  hero: {
    eyebrow: 'Visibilidad en Búsqueda e IA',
    h1: 'SEO, GEO y AEO de Péptidos para Marcas de Investigación',
    intro: [
      'Visibilidad en búsqueda e IA para marcas de péptidos de uso exclusivo en investigación en Estados Unidos. Nos ocupamos del SEO técnico, del contenido, del schema y del trabajo de entidades, y medimos si los asistentes de IA realmente le citan. Nosotros mismos gestionamos un catálogo de péptidos de investigación, así que la categoría no nos resulta nueva.',
      'El alcance se presupuesta después de auditar su sitio. Envíenos la dirección y le diremos qué necesita trabajo y qué dejaríamos en paz por ahora.',
    ],
  },
  sections: [
    {
      eyebrow: 'Alcance',
      title: 'Qué cubre el SEO, GEO y AEO de péptidos',
      blocks: [
        { t: 'p', text: 'Tres públicos leen su sitio web. Los buscadores clásicos, los sistemas de IA generativa y los motores de respuesta que contestan con una frase en lugar de una lista. El trabajo que sirve a los tres se solapa mucho más de lo que admiten la mayoría de las agencias.' },
        { t: 'h3', text: 'Buscadores' },
        { t: 'p', text: 'Esta es la parte conocida. Si Google puede alcanzar sus páginas, entenderlas y hacerlas coincidir con lo que alguien escribió. Cubre el rastreo, la indexación, la estructura del sitio, los enlaces internos, el contenido de las páginas y la intención de búsqueda.' },
        { t: 'h3', text: 'Motores generativos' },
        { t: 'p', text: 'Herramientas como ChatGPT, Perplexity y las superficies de IA de Google construyen respuestas a partir de fuentes. La optimización para motores generativos es el trabajo de ser una fuente clara, bien definida y recuperable. Usted influye en la elegibilidad. No controla el resultado.' },
        { t: 'h3', text: 'Motores de respuesta' },
        { t: 'p', text: 'Algunos sistemas devuelven una única respuesta directa. La optimización para motores de respuesta consiste en poner respuestas claras junto a las preguntas que las suscitan, con una estructura que una máquina pueda extraer sin problemas.' },
        { t: 'p', text: 'El resumen honesto es que estos son tres públicos para un mismo cuerpo de trabajo. Los tratamos así.' },
        { t: 'p', text: 'Eso importa comercialmente, porque decide por qué debería pagar. Un proveedor que le vende SEO, luego GEO y luego AEO como tres productos suele estar vendiéndole un mismo cuerpo de trabajo tres veces. Los cimientos son compartidos. Lo que difiere es el informe.' },
      ],
    },
    {
      eyebrow: 'La Restricción',
      title: 'Por qué los sitios de péptidos de investigación son más difíciles de posicionar',
      blocks: [
        { t: 'p', text: 'La mayoría de los consejos de SEO dan por hecho que se puede escribir libremente sobre lo que hace el producto. Las marcas de péptidos de investigación no pueden. Esa única restricción cambia casi todas las decisiones.' },
        { t: 'h3', text: 'La restricción de contenido' },
        { t: 'p', text: 'Un catálogo de uso exclusivo en investigación tiene que describir compuestos sin describir resultados. Diga demasiado poco y la página no podrá posicionar para nada. Diga demasiado y habrá escrito una afirmación de salud.' },
        { t: 'p', text: 'La línea es más estrecha de lo que la gente espera. Un compuesto descrito como un potente promotor de la curación suena a lenguaje de investigación para un químico. Para un revisor de anuncios o un evaluador de calidad de búsqueda, suena a afirmación de beneficio. Nosotros escribimos pensando en la lectura más estricta.' },
        { t: 'h3', text: 'Dispersión de categorías' },
        { t: 'p', text: 'Los catálogos de péptidos crecen rápido. Cada compuesto necesita una página, cada página necesita una razón de existir, y las categorías construidas en torno a áreas de resultados introducen afirmaciones en la estructura de sus URL sin que nadie se dé cuenta.' },
        { t: 'p', text: '[Nuestro propio catálogo](/products) empareja cada página de compuesto con una página de investigación complementaria. Esa estructura nació del mismo problema que usted tiene. Cada compuesto necesita profundidad real, sin repetir el mismo párrafo escaso cien veces.' },
        { t: 'h3', text: 'El déficit de confianza' },
        { t: 'p', text: 'Esta categoría arrastra un problema de legitimidad que no tiene nada que ver con su negocio. Los compradores buscan si los proveedores son reales, no solo los productos en sí. La documentación, los certificados, una propiedad clara y las respuestas directas hacen más por el posicionamiento aquí de lo que harían en la mayoría de los sectores.' },
        { t: 'p', text: 'Se ve en los propios resultados de búsqueda. Junto a las búsquedas comerciales de proveedores de péptidos, la gente pregunta [qué empresas son legítimas](/blog/how-to-verify-a-peptide-supplier). Las búsquedas relacionadas apuntan hacia foros, donde la gente busca opiniones sin filtrar. Cualquier plan de contenido que ignore esas preguntas está ignorando la mayor de todas.' },
      ],
    },
    {
      eyebrow: 'Cimientos',
      title: 'SEO técnico y arquitectura del sitio',
      blocks: [
        { t: 'p', text: 'Nada más funciona si los cimientos están rotos. El SEO para webs de péptidos empieza aquí, por las partes de un sitio que deciden si cualquier otra cosa puede posicionar. Es un trabajo poco vistoso y medible, y va primero.' },
        { t: 'h3', text: 'Rastreo e indexación' },
        { t: 'p', text: 'Comprobamos a qué pueden llegar realmente los buscadores y los rastreadores de IA. Eso significa directivas de robots, exactitud del sitemap, respuestas del servidor, cadenas de redirección y páginas que devuelven un 404 estando todavía enlazadas.' },
        { t: 'p', text: '[Nuestro propio archivo robots](/robots.txt) nombra los rastreadores de IA que permitimos, incluidos GPTBot, ClaudeBot, PerplexityBot, Google-Extended y anthropic-ai. Puede abrirlo y leerlo. La lista de permitidos es el control que realmente rige el acceso de los rastreadores, y se configura en minutos.' },
        { t: 'p', text: 'También comprobamos las partes de un sitio que deberían quedarse fuera del índice, como las rutas de administración, las rutas de API y los recursos de compilación. Bloquear el directorio equivocado puede eliminar páginas que quería posicionar, y dejar abierto el correcto malgasta presupuesto de rastreo en archivos que nadie busca.' },
        { t: 'h3', text: 'URL y canónicas' },
        { t: 'p', text: 'URL planas y legibles. Una única versión canónica de cada página. Sin variantes con parámetros compitiendo entre sí por el mismo término.' },
        { t: 'p', text: 'Los filtros y las rutas de categoría duplicadas pueden crear versiones que compiten sin que nadie lo note. Las encontramos antes de que se conviertan en un problema de indexación.' },
        { t: 'h3', text: 'Enlazado interno a escala de catálogo' },
        { t: 'p', text: 'Cien páginas de producto sin enlaces internos entre ellas son cien huérfanas. Construimos un enlazado que refleja cómo se relacionan realmente los compuestos, para que la autoridad llegue a las páginas que le importan.' },
        { t: 'p', text: 'También comprobamos que los enlaces existentes resuelvan. Los anclajes rotos y los enlaces que apuntan a páginas que ya no existen son habituales, y son invisibles hasta que alguien mira.' },
      ],
    },
    {
      eyebrow: 'Contenido',
      title: 'Contenido para páginas de producto, de categoría y de investigación',
      blocks: [
        { t: 'p', text: 'Aquí el trabajo de contenido va menos de escribir más y más de escribir lo correcto en el lugar correcto.' },
        { t: 'h3', text: 'Páginas de producto' },
        { t: 'p', text: 'Cada página de compuesto necesita sustancia suficiente para responder a lo que preguntó quien buscaba, dentro de los límites del uso exclusivo en investigación. La secuencia, la forma, la pureza, la documentación, el manejo y el almacenamiento corresponden ahí. Las promesas de resultados no.' },
        { t: 'h3', text: 'Páginas de categoría' },
        { t: 'p', text: 'Las categorías son donde vive la intención. Una página de categoría debería explicar qué agrupa a estos compuestos y quién los compra, en lugar de listar productos bajo un encabezado y detenerse.' },
        { t: 'h3', text: 'Contenido editorial y de investigación' },
        { t: 'p', text: 'Los [artículos de apoyo](/blog) son donde se gana el derecho a posicionar para las preguntas que los compradores hacen antes de comprar. La profundidad importa más que el volumen.' },
        { t: 'p', text: 'Auditamos las bibliotecas existentes antes de ampliarlas. Un blog puede tener artículos largos y sólidos junto a otros escasos y plantillados, y los escasos lastran toda la sección. Arreglar lo que existe suele superar a publicar más.' },
        { t: 'p', text: 'También asignamos los artículos al punto en el que está el comprador. Alguien que está [comparando dos compuestos](/blog/spps-vs-lpps-vs-hybrid-peptide-synthesis) necesita una página distinta de la de alguien que comprueba si un proveedor es real. Ambos necesitan una página distinta a su vez de la de alguien que consulta las condiciones de almacenamiento. Los artículos que intentan servir a los tres no suelen servir a ninguno.' },
      ],
    },
    {
      eyebrow: 'Legible por Máquinas',
      title: 'Schema, entidades y archivos legibles por máquinas',
      blocks: [
        { t: 'p', text: 'Esta es la capa que la mayoría de los sitios de péptidos se saltan, y es la capa en la que más se apoyan los sistemas de IA. Es también la parte de nuestro trabajo que usted mismo puede verificar en cosa de un minuto.' },
        { t: 'h3', text: 'Datos estructurados' },
        { t: 'p', text: 'El marcado schema le dice a una máquina qué es una página en lugar de obligarla a adivinarlo. Implementamos los tipos Organization, Product, Service, Breadcrumb, Article y FAQ allí donde cada uno aplica de verdad.' },
        { t: 'p', text: 'Nuestro propio sitio emite Organization, Product, Service, Breadcrumb, FAQ y [marcado de términos del glosario](/glossary) en distintos tipos de página. No publicamos una valoración agregada, porque inventarse una incumple la política de datos estructurados de Google.' },
        { t: 'h3', text: 'Consolidación de entidades' },
        { t: 'p', text: 'Los sistemas de búsqueda y de IA quieren saber qué es su marca como entidad, no solo qué dicen sus páginas. Eso significa una denominación coherente, una única descripción canónica e identificadores que conecten entre sí sus nodos de schema.' },
        { t: 'p', text: 'Seremos francos con esta. Nuestras propias páginas de servicio emiten bloques de schema separados sin identificadores compartidos entre ellos. Eso está en nuestra lista de arreglos. Preferimos decírselo a dar a entender que el trabajo está terminado.' },
        { t: 'p', text: 'Para un sitio de catálogo esto vale dinero de verdad. Los identificadores permiten declarar una sola vez que su marca, sus páginas de servicio y sus páginas de producto pertenecen a la misma organización. Sin ellos, una máquina tiene que deducirlo a partir de textos que se parecen.' },
        { t: 'h3', text: 'Qué hace y qué no hace llms.txt' },
        { t: 'p', text: 'Un archivo llms.txt da a los sistemas de IA un resumen claro de su sitio. [Nosotros publicamos uno](/llms.txt), y usted puede leerlo.' },
        { t: 'p', text: 'Lo que no le vamos a decir es que impulse la visibilidad en IA. Se informó de que un miembro del personal de Google, en un evento de Search Central en julio de 2025, dijo que Google no admite llms.txt. El mismo informe decía que Google no tiene planes de admitirlo. Por separado se informó de que John Mueller dijo que ningún sistema de IA lo estaba usando en ese momento. Algunas pruebas de registros de servidor sugieren que OpenAI lo descarga, aunque esas pruebas no están verificadas.' },
        { t: 'p', text: 'Esas son declaraciones reportadas de 2025, no documentos de política de Google. Publicamos el archivo porque es barato e inofensivo. No lo vendemos como una estrategia.' },
      ],
    },
    {
      eyebrow: 'GEO',
      title: 'Optimización para motores generativos',
      blocks: [
        { t: 'p', text: 'La optimización para motores generativos es la parte más nueva de este trabajo y la que más ruido tiene alrededor. Esto es lo que creemos que se sostiene.' },
        { t: 'h3', text: 'En qué influye realmente el trabajo' },
        { t: 'p', text: 'Los sistemas de IA construyen respuestas a partir de fuentes que pueden recuperar, analizar y considerar fiables. Usted puede hacer que su sitio sea más fácil de recuperar, más claro de analizar y más evidentemente creíble. Puede ser coherente sobre quién es en cada página y en cada mención externa. Puede publicar material que merezca ser citado.' },
        { t: 'p', text: 'Eso es trabajo real con un efecto real sobre la elegibilidad. La mayor parte de ello es también, sencillamente, buen SEO, que es la parte incómoda para cualquiera que venda GEO como un producto aparte.' },
        { t: 'p', text: 'En ese mismo evento de julio de 2025, se informó de que la postura de Google era simple. La práctica normal de SEO es lo que hace que el contenido entre en las Vistas Generales de IA, y no se requiere ninguna disciplina aparte. Creemos que eso es correcto en términos generales, y preferimos estar de acuerdo abiertamente a vender esquivándolo.' },
        { t: 'h3', text: 'Lo que nadie controla' },
        { t: 'p', text: 'Ninguna agencia controla si ChatGPT, Gemini, Perplexity o las Vistas Generales de IA mencionan su marca en una respuesta concreta. Los sistemas cambian cada semana, los resultados varían entre usuarios y ninguno publica un mecanismo de clasificación.' },
        { t: 'p', text: 'Quien promete citas está prometiendo algo que no puede entregar. Le diremos qué hicimos, qué se movió y qué no podemos atribuir.' },
        { t: 'p', text: 'Por eso también medimos. Si nadie controla el resultado, lo único responsable es hacer un seguimiento honesto. Eso incluye informar de los meses en los que el seguimiento muestra muy poco.' },
      ],
    },
    {
      eyebrow: 'AEO',
      title: 'Optimización para motores de respuesta',
      blocks: [
        { t: 'p', text: 'Los motores de respuesta premian el contenido que responde a la pregunta de forma directa y está lo bastante bien estructurado como para extraerse.' },
        { t: 'h3', text: 'Respuestas directas junto a sus preguntas' },
        { t: 'p', text: 'El patrón es simple. Plantee la pregunta como encabezado, respóndala en la primera frase de debajo y luego añada el detalle. Sin carraspeos antes de que llegue la respuesta.' },
        { t: 'p', text: 'Aplicamos esto en páginas de producto, de categoría y de artículo, y no solo en un bloque de preguntas frecuentes al final. Una respuesta enterrada en el cuarto párrafo de una página de producto es una respuesta que una máquina probablemente se perderá.' },
        { t: 'h3', text: 'El marcado de FAQ después de mayo de 2026' },
        { t: 'p', text: 'Esto importa y la mayoría de las agencias no ha actualizado su discurso. El registro de cambios de datos estructurados de Google recoge que el resultado enriquecido de FAQ ya no se muestra en los resultados de la Búsqueda de Google, tras un anuncio de mayo de 2026. Ya se había restringido en septiembre de 2023 a sitios gubernamentales y sanitarios conocidos y con autoridad.' },
        { t: 'p', text: 'Así que el marcado de FAQ ya no le consigue un resultado enriquecido. Sigue ayudando a las máquinas a entender qué texto responde a qué pregunta, lo cual importa para los sistemas de IA que analizan su página. Ambas mitades son ciertas, y una agencia que le presupueste resultados enriquecidos de FAQ en 2026 le está presupuestando algo que ya no existe.' },
        { t: 'p', text: 'Una cosa más que comprobamos. Las respuestas de las FAQ a menudo contradicen la página en la que están, y la respuesta de la FAQ suele ser la que una máquina extrae. Auditamos lo que su página ya afirma antes de añadirle nada.' },
      ],
    },
    {
      eyebrow: 'Medición',
      title: 'Medir la visibilidad en IA con conjuntos de prompts',
      blocks: [
        { t: 'p', text: 'Si la visibilidad en IA forma parte del encargo, hay que medirla. De lo contrario es una línea en una factura sin ninguna cifra detrás. Cualquier agencia de optimización para búsqueda con IA debería poder decirle cómo lo hará.' },
        { t: 'h3', text: 'Qué rastrea un conjunto de prompts' },
        { t: 'p', text: 'Definimos un conjunto de preguntas que un comprador real de su categoría le haría a un asistente de IA. Las ejecutamos según un calendario y registramos si su marca aparece, si se cita como fuente y qué dice la respuesta sobre usted.' },
        { t: 'p', text: 'El método y la frecuencia se fijan durante la auditoría, porque dependen de su categoría, de sus competidores y del punto de partida. Los pondremos por escrito antes de empezar el trabajo en lugar de describirlos vagamente ahora.' },
        { t: 'h3', text: 'Qué no puede demostrar' },
        { t: 'p', text: 'Un conjunto de prompts es un instrumento de medición. No es un sistema de clasificación, y el movimiento dentro de él no es prueba de que una acción concreta lo haya causado.' },
        { t: 'p', text: 'Lo que sí le da es una base de referencia y una tendencia, donde la mayoría de las marcas no tienen ninguna de las dos. También le da una lectura temprana de si los sistemas de IA describen su negocio correctamente.' },
      ],
    },
    {
      eyebrow: 'Cobertura Ganada',
      title: 'Relaciones públicas digitales y menciones ganadas',
      blocks: [
        { t: 'p', text: 'Los sistemas de IA ponderan lo que otros sitios creíbles dicen sobre usted, no solo lo que usted dice de sí mismo. Las menciones de marca, la cobertura sectorial y las referencias genuinas del sector contribuyen todas.' },
        { t: 'p', text: 'Planificamos este trabajo e identificamos objetivos realistas en su categoría. Somos concretos sobre el alcance durante la auditoría, porque los resultados de la difusión dependen de qué tiene usted que merezca cobertura.' },
        { t: 'p', text: 'Lo que gana cobertura en esta categoría no suele ser el anuncio de un producto. Son datos que nadie más tiene, una explicación clara de algo que el sector encuentra confuso, o una postura sobre un cambio normativo que afecta a los compradores. Le ayudamos a averiguar cuál de esos puede ofrecer con credibilidad.' },
        { t: 'p', text: 'No nombraremos publicaciones como socias ni insinuaremos relaciones que no existen. Si alguien le enseña un muro de logotipos, pregunte cuál es realmente la relación. Lo mismo se aplica a nosotros, y por eso no hay ningún muro de logotipos en esta página.' },
      ],
    },
    {
      eyebrow: 'Cumplimiento',
      title: 'Mantener intacto el contenido de uso exclusivo en investigación',
      blocks: [
        { t: 'p', text: 'El SEO de péptidos de investigación tiene una regla que el SEO general no tiene. El trabajo tiene que dejar [su postura de cumplimiento](/compliance) exactamente donde estaba. Un crecimiento que crea un problema de afirmaciones no es crecimiento.' },
        { t: 'h3', text: 'Texto de mecanismo que se lee como un resultado' },
        { t: 'p', text: 'El fallo habitual no es un descargo de responsabilidad ausente. Es el texto de mecanismo enmarcado como investigación que se lee como un beneficio para cualquiera fuera del laboratorio.' },
        { t: 'p', text: 'Revisamos el lenguaje de producto y de categoría con eso en mente. Unos descargos contundentes al pie de una página no neutralizan una afirmación de beneficio en mitad de ella.' },
        { t: 'h3', text: 'La documentación como activo de posicionamiento' },
        { t: 'p', text: 'Los [certificados](/blog/how-to-read-coa-for-peptides), los datos de pureza, las pautas de manejo y el detalle del origen son el contenido que los compradores realmente quieren en esta categoría. Resulta además que son el contenido con menos probabilidades de crear un problema de afirmaciones.' },
        { t: 'p', text: 'Tratamos la documentación como un activo de posicionamiento y no como un adjunto. Comprobamos específicamente si hay cálculos de dosis y pautas de administración bajo un encabezado de uso exclusivo en investigación. Aparece en sitios en producción, a menudo añadido años atrás por alguien que actuaba de buena fe. Esas páginas hay que arreglarlas antes que promocionarlas.' },
        { t: 'p', text: 'Esto es trabajo de integridad del contenido, no asesoramiento legal. La redacción de anuncios y la revisión de la política de fichas corresponden a nuestro servicio de consultoría de cumplimiento.' },
      ],
    },
    {
      eyebrow: 'Proceso',
      title: 'Cómo se desarrolla un encargo',
      blocks: [
        { t: 'p', text: 'Todo encargo empieza con una auditoría. Miramos el rastreo, la indexación, la estructura, el contenido, el schema, el posicionamiento existente y la visibilidad actual en IA. Después le contamos lo que encontramos y lo que costaría arreglarlo.' },
        { t: 'p', text: 'A partir de ahí el trabajo avanza por etapas, los cimientos primero, porque el contenido construido sobre unos cimientos rotos no aguanta. El acceso técnico va antes que la estructura, y la estructura antes que el contenido. La medición se configura antes de que empiece el trabajo de contenido, para que luego haya algo con lo que comparar. Usted recibe los hallazgos de la auditoría siga o no con nosotros.' },
        { t: 'p', text: 'También le decimos qué creemos que no merece la pena hacer. Le decimos qué arreglos creemos que concentran la mayor parte de la ganancia disponible y qué refinamientos pueden esperar.' },
        { t: 'p', text: 'Confirmamos el equipo, el formato de los informes y la frecuencia por escrito al inicio del encargo. Prometer aquí un patrón que puede no encajar con su alcance no ayudaría a nadie.' },
      ],
    },
    {
      eyebrow: 'Entregables',
      title: 'Qué recibe',
      blocks: [
        { t: 'p', text: 'Los servicios de SEO de péptidos se venden a menudo como una lista de sustantivos, así que aquí está la nuestra en términos claros. El alcance confirmado cubre el SEO técnico y on-page, la estrategia de contenido y el trabajo de schema y entidades. Cubre además la optimización para motores generativos y de respuesta, la medición de visibilidad en IA frente a un conjunto de prompts definido y la planificación de relaciones públicas digitales legítimas.' },
        { t: 'p', text: 'Lo que eso produce en la práctica es una auditoría con hallazgos y prioridades, y después trabajo de implementación contra esas prioridades. Los informes separan lo que hicimos de lo que se movió.' },
        { t: 'p', text: 'Esa separación es deliberada. Los resultados de búsqueda se mueven por razones que nadie controla, incluidas las actualizaciones de algoritmo y la actividad de la competencia. Un informe que presenta cada cambio como resultado de la iguala no le está diciendo gran cosa.' },
        { t: 'p', text: 'La lista detallada de entregables se confirma con usted durante la definición del alcance, porque depende de lo que arroje su auditoría. Preferimos darle una lista exacta más tarde que una genérica ahora.' },
      ],
    },
    {
      eyebrow: 'Precios',
      title: 'Cuánto cuesta',
      blocks: [
        { t: 'p', text: 'No publicamos ningún precio aquí, y es deliberado más que evasivo. Presupuestamos el alcance después de haber mirado su sitio.' },
        { t: 'h3', text: 'De qué depende el precio' },
        { t: 'p', text: 'El tamaño del catálogo es el mayor factor. Un catálogo de veinte compuestos y uno de doscientos son proyectos distintos. Después está el estado de sus cimientos técnicos. Luego, cuánto contenido existente hay que arreglar en lugar de añadir, si existe schema siquiera y si la medición de visibilidad en IA entra en el alcance.' },
        { t: 'p', text: 'Una cosa diremos sobre el mercado. Los rangos mensuales publicados en este nicho son muy amplios, y un rango en una web no le dice nada sobre lo que su sitio necesita. La cifra útil es la que llega después de que alguien haya mirado.' },
        { t: 'p', text: 'Envíenos la dirección de su sitio y le diremos qué franja de trabajo necesita y qué implicaría. Tendrá una cifra antes de comprometerse a nada.' },
      ],
    },
    {
      eyebrow: 'Diligencia Debida',
      title: 'Cómo juzgar una agencia de SEO de péptidos',
      blocks: [
        { t: 'p', text: 'Esta categoría atrae a proveedores difíciles de comprobar. Esto es lo que creemos que un comprador debería buscar, aplicado a nosotros tanto como a cualquiera.' },
        { t: 'h3', text: 'Preguntas que merece la pena hacer a cualquier agencia' },
        { t: 'p', text: 'Cuál es la entidad legal detrás del negocio y dónde está registrada. Si hay una dirección real y un teléfono que funcione. Quién hará el trabajo y si puede hablar con esa persona.' },
        { t: 'p', text: 'Pregunte qué pruebas tienen y luego mire si las pruebas coinciden con la afirmación. Una cifra de resultado típico sin ningún cliente nombrado detrás no es una prueba. Tampoco lo es una cifra de ingresos que no se puede rastrear.' },
        { t: 'p', text: 'Pregunte qué no van a prometer. Cualquier agencia que no diga las palabras «no podemos garantizar un posicionamiento» le está diciendo algo.' },
        { t: 'p', text: 'Pregunte cómo medirán la visibilidad en IA, y escuche si la respuesta contiene un método o un adjetivo.' },
        { t: 'p', text: 'Pregunte de quién es el trabajo si usted se va. Su analítica, su Search Console, su contenido y su schema deberían quedarse todos con usted. Una agencia que trata el acceso como palanca es un riesgo para su negocio.' },
        { t: 'p', text: 'Por nuestra parte, nuestro número de teléfono está publicado en nuestro archivo llms.txt, en el +1 (843) 330-7365. No tenemos resultados de clientes que enseñarle para este servicio, porque es nuevo. Preferimos decirlo a tomar prestadas las cifras de otro.' },
      ],
    },
    {
      eyebrow: 'Encaje',
      title: 'Para quién es esto y para quién no',
      blocks: [
        { t: 'p', text: 'Hacemos SEO para empresas de péptidos que operan bajo términos de uso exclusivo en investigación en Estados Unidos. Las cuentas mayoristas, las marcas independientes, los operadores de catálogo y los [nuevos entrantes](/services/launch-support) son todos elegibles. No necesita tener ya una cuenta con nosotros.' },
        { t: 'p', text: 'No es para quien venda péptidos para consumo humano, haga afirmaciones terapéuticas o busque ayuda para posicionar un producto como un tratamiento. Rechazaremos ese trabajo, y cualquier otro debería hacer lo mismo.' },
        { t: 'p', text: 'También rechazamos trabajo cuando la búsqueda no es el problema. Si su sitio no puede aceptar un pedido, o su documentación no está lista para los compradores que quiere, el tráfico no lo arreglará. Se lo diremos.' },
      ],
    },
  ],
  faq: {
    eyebrow: '(FAQ)',
    title: 'Preguntas que hacen los compradores',
    items: [
      { q: '¿Existe una agencia de SEO especializada en empresas de péptidos de investigación?', a: 'Sí. Esta es una. Trabajamos solo con negocios de péptidos de uso exclusivo en investigación en Estados Unidos, y nosotros mismos gestionamos un catálogo de péptidos de investigación. Eso significa que ya conocemos las restricciones de contenido, las estructuras de categoría y las expectativas de documentación antes de empezar. No somos una agencia generalista añadiendo un vertical a una lista.' },
      { q: '¿En qué se diferencia el SEO de péptidos del SEO de otros sitios de comercio electrónico?', a: 'La mecánica es la misma. La restricción no. La mayoría de los sitios de comercio electrónico pueden describir lo que un producto hace por el comprador, que es donde suele vivir la intención de búsqueda comercial. Un catálogo de uso exclusivo en investigación no puede, así que el posicionamiento hay que construirlo a partir del detalle de la secuencia, la documentación, las pautas de manejo, la información de origen y un contexto de investigación genuino. La arquitectura de categorías también es más difícil, porque las categorías con forma de resultado introducen afirmaciones en sus URL.' },
      { q: '¿Qué incluye un servicio de SEO, GEO y AEO de péptidos?', a: 'SEO técnico y on-page, estrategia de contenido y trabajo de schema y entidades. También optimización para motores generativos y de respuesta, medición de visibilidad en IA frente a un conjunto de prompts definido y planificación de relaciones públicas digitales legítimas. Los entregables detallados se confirman durante la definición del alcance, porque dependen de lo que encuentre la auditoría. Un sitio de veinte páginas y un catálogo de doscientas necesitan trabajos distintos en órdenes distintos.' },
      { q: '¿Es el GEO distinto del SEO?', a: 'En parte, y menos de lo que sugiere la mayoría de quienes lo venden. La optimización para motores generativos se centra en ser una fuente clara, recuperable y creíble que los sistemas de IA puedan usar. En la práctica la mayor parte de ese trabajo es accesibilidad técnica, claridad de entidad y calidad del contenido, que es SEO. En un evento de Google en julio de 2025, se informó de que la postura de Google era que la práctica normal de SEO es lo que hace que el contenido entre en las Vistas Generales de IA. Creemos que eso es correcto en términos generales.' },
      { q: '¿Es el AEO distinto del GEO?', a: 'Se solapan. La optimización para motores de respuesta trata de la forma de su contenido. Eso significa respuestas directas colocadas junto a las preguntas que las suscitan, en una estructura que una máquina pueda extraer. La optimización para motores generativos es más amplia y cubre si usted es siquiera una fuente creíble y recuperable. Una es sobre todo formato y claridad. La otra es sobre todo confianza y accesibilidad.' },
      { q: '¿Puede un sitio de péptidos de investigación aparecer en respuestas generadas por IA?', a: 'Puede. La elegibilidad viene de ser rastreable, estar claramente definido como entidad y ser lo bastante útil como para citarse. El contenido de uso exclusivo en investigación no está excluido de las respuestas de IA, aunque los compuestos con sensibilidad regulatoria suelen devolver respuestas cautelosas y muy matizadas. En lo que sí podemos influir es en si usted es una fuente que el sistema puede encontrar y analizar. Lo que aparezca en una respuesta concreta no nos corresponde prometerlo.' },
      { q: '¿Puede una marca de péptidos ser citada por ChatGPT?', a: 'A veces, y nadie puede prometerlo. La cita depende de si el sistema recupera su página y encuentra en ella una respuesta clara. Depende también de si su sitio se considera creíble para esa pregunta. Una estructura clara, una información de entidad coherente y una documentación genuinamente útil mejoran todas las probabilidades. Quien le presupueste citas garantizadas en un asistente concreto está vendiendo algo que no controla.' },
      { q: '¿Ayuda llms.txt a la visibilidad en la búsqueda con IA?', a: 'Nosotros publicamos uno y usted puede leerlo, así que no estamos en contra. La respuesta honesta es que las pruebas son escasas. En un evento de Google Search Central en julio de 2025, se informó de que un miembro del personal de Google dijo que Google no admite llms.txt. Por separado se informó de que John Mueller dijo que ningún sistema de IA lo estaba usando en ese momento. Algunas pruebas no verificadas de registros de servidor sugieren que OpenAI lo descarga. Lo publicamos porque no cuesta casi nada. No lo tratamos como una estrategia de visibilidad.' },
      { q: '¿Para qué sirve el marcado schema ahora que los resultados enriquecidos de FAQ han desaparecido?', a: 'El schema le dice a una máquina qué es una página en lugar de obligarla a inferirlo. El registro de cambios de datos estructurados de Google recoge que el resultado enriquecido de FAQ ya no se muestra en los resultados de la Búsqueda de Google. Eso siguió a un anuncio de mayo de 2026. La función ya se había limitado en septiembre de 2023 a sitios gubernamentales y sanitarios conocidos y con autoridad. Así que el marcado de FAQ ya no consigue ese resultado visual. Sigue ayudando a las máquinas a asociar respuestas con preguntas, lo cual importa para los sistemas de IA que leen su página, y otros tipos de schema siguen impulsando funciones de búsqueda reales.' },
      { q: '¿Cómo se mide la visibilidad en IA?', a: 'Con un conjunto definido de prompts, ejecutado según un calendario, registrando si su marca aparece, si se cita y cómo se la describe. Eso se sitúa junto a los datos de Search Console en lugar de sustituirlos. El conjunto de prompts, los motores cubiertos y la frecuencia se acuerdan durante la auditoría, porque dependen de su categoría y de su punto de partida. Un conjunto de prompts le da una base de referencia y una tendencia. No demuestra causalidad.' },
      { q: '¿Cuánto cuesta el SEO de péptidos?', a: 'Presupuestamos el alcance después de auditar su sitio, así que no hay ninguna cifra en esta página. El coste lo determinan sobre todo el tamaño del catálogo y el estado de sus cimientos técnicos. Después, cuánto contenido hay que arreglar en lugar de añadir y si la medición de visibilidad en IA entra en el alcance. Envíenos la dirección de su sitio y le diremos qué implica el trabajo y qué cuesta antes de que se comprometa.' },
      { q: '¿Cuánto tarda el SEO en funcionar?', a: 'Depende de dónde empiece, y quien le dé un número de meses sin ver su sitio está adivinando. Los arreglos técnicos pueden notarse en la indexación en cuestión de semanas. El trabajo de contenido y de autoridad tarda más. Un sitio sin schema, con enlaces internos rotos y páginas de producto escasas tiene más terreno que recuperar que uno con cimientos sólidos. Le diremos qué esperamos que se mueva primero, y no pondremos fecha a un posicionamiento.' },
      { q: '¿Cómo puedo saber si una agencia de SEO de péptidos es legítima?', a: 'Compruebe lo que es comprobable. Una entidad legal con nombre, una dirección registrada, un teléfono que funcione y personas con las que realmente pueda hablar. Después ponga a prueba si sus pruebas coinciden con sus afirmaciones, porque una cifra de resultado típico sin ningún cliente detrás es marketing, no evidencia. Pregunte qué se niegan a prometer. La agencia que no diga que no puede garantizar posicionamientos es con la que hay que tener cuidado.' },
      { q: '¿Qué debería tener listo mi negocio antes de empezar?', a: 'Acceso a su sitio y a su analítica, incluida Search Console, además de quien pueda aprobar cambios de contenido. Una lista actual de productos con el estado de su documentación es útil, igual que cualquier registro de lo que ya ha probado. Si su postura de cumplimiento ha sido revisada alguna vez por un abogado, díganos cuáles son los límites. Nada de esto tiene que estar ordenado antes de contactarnos.' },
    ],
  },
  closing: {
    title: 'Servicios relacionados y siguiente paso',
    blocks: [
      { t: 'p', text: 'Las webs de péptidos se construyen en nuestro [servicio de desarrollo web](/services/website-development), donde el SEO técnico se resuelve durante la construcción. El trabajo de búsqueda continuado es este encargo. La [publicidad](/services/peptide-advertising) y el [procesamiento de pagos](/services/payment-processing) para marcas de péptidos de investigación se cubren por separado, y la consultoría de cumplimiento se ocupa de la redacción de anuncios y de la revisión de la política de fichas.' },
      { t: 'p', text: 'Si quiere saber qué necesita su sitio, envíenos la dirección y una línea sobre su negocio. Le responderemos con lo que encontramos, en lenguaje claro, con lo que más merece la pena arreglar primero en lo alto.' },
      { t: 'p', text: 'Si no está seguro de en qué lado de la línea del uso exclusivo en investigación está su contenido, pregúntenos antes de gastar dinero en búsqueda.' },
    ],
  },
  cta: {
    whatsapp: 'Escríbanos por WhatsApp',
    email: 'Escribir a sales@99puritywholesale.com',
    waMessage: 'Hola, me gustaría consultar sobre SEO, GEO y AEO para mi sitio de péptidos de investigación. La dirección de mi web: ',
  },
  schema: {
    serviceName: 'SEO, GEO y AEO de Péptidos',
    serviceDescription:
      'Visibilidad en búsqueda e IA para marcas de péptidos de uso exclusivo en investigación en Estados Unidos. SEO técnico, contenido, schema y trabajo de entidades, optimización para motores generativos y de respuesta, y medición de visibilidad en IA frente a un conjunto de prompts definido. El alcance se presupuesta tras una auditoría del sitio.',
    audience: 'Marcas de péptidos de uso exclusivo en investigación y operadores de catálogo en Estados Unidos',
    catalogName: 'Alcance del SEO, GEO y AEO de péptidos',
    catalogItems: [
      'SEO técnico y on-page',
      'Estrategia de contenido para páginas de producto, de categoría y de investigación',
      'Trabajo de schema, entidades y archivos legibles por máquinas',
      'Optimización para motores generativos',
      'Optimización para motores de respuesta',
      'Medición de visibilidad en IA frente a un conjunto de prompts definido',
      'Planificación de relaciones públicas digitales legítimas',
    ],
    home: 'Inicio',
  },
};

export const CONTENT: Record<'en' | 'es', PageCopy> = { en, es };
export default CONTENT;
