/**
 * Bilingual copy for /services/peptide-advertising.
 *
 * The Spanish is a translation of the English, not a different argument: every claim,
 * hedge and refusal in `en` is carried over to `es` unchanged in meaning.
 *
 * Inline links are written as [label](/href) and rendered through renderInlineLinks with
 * one shared `seen` Set per page render, so no destination is ever linked twice.
 */

export type Block =
  | { t: 'p'; text: string }
  | { t: 'lead'; label: string; text: string }
  | { t: 'h3'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; header: string[]; rows: string[][] }
  | { t: 'cards'; cards: { title: string; items: string[] }[] };

export interface Section {
  eyebrow: string;
  title: string;
  blocks: Block[];
}

export interface PageCopy {
  meta: { title: string; description: string; keywords: string[] };
  breadcrumb: { services: string; current: string };
  hero: { eyebrow: string; h1: string; intro: string; blocks: Block[] };
  sections: Section[];
  faq: { eyebrow: string; title: string; subtitle: string; items: { q: string; a: string }[] };
  closing: {
    eyebrow: string;
    title: string;
    blocks: Block[];
    ctaHeading: string;
    ctaBody: string;
    disclaimer: string;
  };
  cta: { whatsapp: string; email: string; waMessage: string };
}

const en: PageCopy = {
  meta: {
    title: 'Peptide Marketing Agency for RUO Brands | 99 Purity',
    description:
      'A peptide marketing agency inside the peptide supply chain. Policy-aware Meta, Google and TikTok advertising for RUO brands. Platforms still decide approval.',
    keywords: [
      'peptide marketing agency',
      'peptide advertising',
      'peptide ads',
      'peptide advertising agency',
      'advertising for peptide companies',
      'meta ads for peptides',
      'google ads for peptides',
      'peptide advertising compliance',
      'restricted ad account help peptides',
      'research peptide advertising',
    ],
  },
  breadcrumb: { services: 'Services', current: 'Peptide Advertising' },
  hero: {
    eyebrow: 'Advertising',
    h1: 'Peptide Advertising From Inside the Supply Chain',
    intro: 'We supply research peptides to the businesses that sell them. Now we run the advertising too.',
    blocks: [
      { t: 'p', text: 'That order matters. We already know how an RUO catalogue is built, what a certificate of analysis is for, and why a research buyer is not a consumer. That is knowledge which otherwise gets built while your campaigns are already running.' },
      { t: 'p', text: 'This is peptide advertising and peptide marketing for research-use-only brands in the United States. We manage Meta, Google and TikTok campaigns, write the creative, and work with you on the pages your ads point to. You keep your own ad account. Approval and enforcement stay with the platforms, and no agency can change that.' },
      { t: 'p', text: 'Open to existing wholesale accounts and to any legitimate RUO peptide business.' },
      { t: 'p', text: 'Send your website address and one line about what you sell. That is enough to start.' },
    ],
  },
  sections: [
    {
      eyebrow: 'Platform Policy',
      title: 'Can you advertise peptides on Facebook, Google and TikTok',
      blocks: [
        { t: 'p', text: 'Sometimes, and the three platforms are not the same. Here is the short answer before the detail.' },
        { t: 'p', text: 'None of the three names peptides in its published advertising policy. What each one publishes instead is a broader rule that a research peptide seller can fall under, and each reserves the decision for itself. So eligibility is never a settled fact about the product. It is a judgment about your business, made by the platform, and it can be revisited after your ads are live.' },
        { t: 'p', text: 'What the three actually publish:' },
        {
          t: 'table',
          header: ['', 'What would catch a peptide seller', 'Does it name peptides', 'Published route for this category'],
          rows: [
            ['Google Ads', 'Unapproved substances, applied "regardless of any claims of legality". Also a separate ban on promoting speculative or experimental medical treatments', 'No', 'None published'],
            ['Meta', 'Illicit or recreational drugs and "other unsafe substances, products or supplements, as determined by Meta"', 'No', 'None published for research chemicals as such'],
            ['TikTok', 'The US healthcare table covers prescription medicine, over-the-counter medicine and medical devices, each needing regulator approval. There is no row for dietary or healthcare supplements', 'No', 'None published'],
          ],
        },
        { t: 'p', text: 'Two details from those policies are worth knowing before you spend anything.' },
        { t: 'p', text: 'Google’s list of unapproved pharmaceuticals and supplements describes itself as “not an exhaustive list”. It gives examples, mostly anabolic steroid product names. A compound missing from the list is not thereby allowed.' },
        { t: 'p', text: 'Meta’s wording is “as determined by Meta”. That is discretion written into the policy. An account can comply with every published rule and still be judged unsafe.' },
        { t: 'p', text: 'One boundary we will not blur. This is a reading of published advertising policy, not legal advice. Whether your products are lawful to sell is a separate question from whether a platform will carry your ads, and it depends on the product, the claims, the audience and the jurisdiction. Ask a qualified lawyer about the first. We can help with the second.' },
      ],
    },
    {
      eyebrow: 'Presentation',
      title: 'Why the rules land differently on a research catalogue',
      blocks: [
        { t: 'p', text: 'Read those three policies closely and something useful falls out. The word peptide appears in none of them. What the rules actually turn on is how a business presents itself.' },
        { t: 'p', text: 'Google’s phrase is the clearest. Promotion of certain products is not allowed “regardless of any claims of legality”. A research-use-only notice is a claim of legality. It describes how a product may be sold and used. It does not create advertising eligibility, and it does not override a platform rule.' },
        { t: 'p', text: 'That surprises people, so it is worth stating plainly. RUO wording is necessary. It is not sufficient. We have seen the belief that a disclaimer settles the question, and the policy language says otherwise.' },
        { t: 'p', text: 'What a reviewer is actually weighing is closer to this:' },
        {
          t: 'ul',
          items: [
            'Whether the page reads as a research supply catalogue or as a consumer health shop',
            'Whether compounds are named scientifically or by the outcome people associate with them',
            'Whether any text implies a human benefit, including in headings, image alt text and blog posts',
            'Whether the business identity is clear and consistent',
            'Whether the destination page matches what the ad promised',
          ],
        },
        { t: 'p', text: 'A research catalogue can fail that read while being entirely accurate. Mechanism statements drawn from published studies are legitimate science writing. The same sentence on a page an ad points to can read as a health claim to a reviewer working at speed. The study framing does not always survive the journey.' },
        { t: 'p', text: 'So the controllable variable is presentation, not paperwork. That is the part we work on with you, and it is the part that tends to get skipped, because it means changing the site rather than changing the ad.' },
        { t: 'p', text: 'Our [research-use position](/compliance) is published if you want to see how we handle it.' },
      ],
    },
    {
      eyebrow: 'Channels',
      title: 'What a peptide marketing agency does, and what we do',
      blocks: [
        { t: 'p', text: 'A peptide marketing agency runs paid acquisition for a business that most agencies will not take, and does it without pretending the restrictions are not there. In practice that means campaign management, creative built for review, and continuous attention to the pages the ads point to.' },
        { t: 'p', text: 'Advertising for peptide companies is narrower work than general ecommerce marketing. The targeting is ordinary. The constraint is everything upstream of it.' },
        { t: 'p', text: 'We manage three channels.' },
        { t: 'h3', text: 'Meta advertising for peptides' },
        { t: 'p', text: 'Facebook and Instagram sit under one set of Advertising Standards. Judging by the questions Google surfaces alongside this topic, Meta is the platform peptide businesses ask about first. Meta prohibits unsafe substances, products or supplements as it determines them, which leaves the category permanently inside a discretionary rule.' },
        { t: 'p', text: 'We build campaigns for that reality. Creative is written to pass review on its own terms. Account structure is kept clean so one rejected ad does not read as a pattern. And we watch rejections as signal, because a rejection reason tells you which part of the file a reviewer disliked.' },
        { t: 'p', text: 'What we will not do is route your traffic through somebody else’s advertising account. More on that below.' },
        { t: 'h3', text: 'Google advertising for peptides' },
        { t: 'p', text: 'Search intent is the attraction here. Somebody typing a compound name is further along than anybody scrolling a feed. The difficulty is that Google’s healthcare and medicines policy disallows unapproved substances regardless of any claims of legality, and separately disallows promoting speculative or experimental medical treatments.' },
        { t: 'p', text: 'Google also restricts prescription drug terms in ads, landing pages and keywords. That makes keyword selection and page wording a policy question rather than a performance question. We treat it that way, and we tell you when a term is not worth the risk.' },
        { t: 'h3', text: 'TikTok advertising for peptides' },
        { t: 'p', text: 'TikTok is the least settled of the three for this category and we say so. Its US healthcare policy is organised around regulator-approved categories. Prescription medicine, over-the-counter medicine and medical devices are each allowed with proof of approval and certification from the appropriate regulator, with an 18 or older audience. There is no published row for dietary or healthcare supplements in that table.' },
        { t: 'p', text: 'A category with no published row is not a permitted category. It is a category with no stated route. We will run TikTok where a legitimate route exists for your business, and we will tell you when we think there is not one.' },
      ],
    },
    {
      eyebrow: 'Creative',
      title: 'Creative that is written for review',
      blocks: [
        { t: 'p', text: 'Peptide ads get rejected for what they say, as much as for what they sell. That distinction is the useful one, because wording is the part you control.' },
        { t: 'p', text: 'Read the platform policies and the triggers are consistent. An ad that would pass for a supplement brand carries a phrase implying a human outcome. A compound is named by what people hope it does. A before-and-after image appears. A testimonial describes a personal result. Any one of those turns a research supply ad into a health claim.' },
        { t: 'p', text: 'Creative that survives review tends to share a few habits:' },
        {
          t: 'ul',
          items: [
            'Compounds named scientifically, in the ad and on the page it opens',
            'No dosage, administration or protocol language anywhere',
            'No therapeutic, diagnostic or outcome claims, including implied ones',
            'No personal-result testimonials and no before-and-after imagery',
            'Research-use framing carried through, not bolted on at the end',
            'Claims that match what the destination page actually says',
          ],
        },
        { t: 'p', text: 'We write to that standard because it is the only standard that holds. Policy-aware creative reduces avoidable rejections. It does not guarantee approval, and anybody telling you otherwise is describing something they do not control.' },
        { t: 'p', text: 'If what you need is a standalone review of your existing ad wording, listing text and packaging against research-use standards, that sits with our compliance consulting service rather than here. This section covers the creative we produce while running your campaigns.' },
      ],
    },
    {
      eyebrow: 'Destination',
      title: 'Where the ads point',
      blocks: [
        { t: 'p', text: 'Here is the fact that changes how this work should be done. Meta states that its ad review “may include looking at images, video, text and targeting information, as well as an ad’s destination, like a landing page or website.”' },
        { t: 'p', text: 'The destination is in scope. Not implied, published. Meta also states that review is typically completed within 24 hours but may take longer, and that ads can be reviewed again after they are already running.' },
        { t: 'p', text: 'Three things follow.' },
        { t: 'lead', label: 'Your landing page is part of your ad.', text: 'A clean ad pointing at a page that reads as consumer health marketing is an inconsistent submission. The mismatch is the problem, not either half on its own.' },
        { t: 'lead', label: 'Approval is not permanent.', text: 'Because ads can be re-reviewed while live, a page edited after launch can affect campaigns that were already running. Changes to the destination need to be treated as campaign changes.' },
        { t: 'lead', label: 'Cloaking is not a compliance method.', text: 'Showing reviewers one page and buyers another is sometimes sold in this industry as a technical solution. If the destination is explicitly part of what is being reviewed, then swapping it is misrepresenting the thing under review. We do not do it, we will not set it up, and we think any agency offering it is selling you a risk it has priced into its own margins and not yours.' },
        { t: 'p', text: 'What we look at on your pages, before anything is submitted:' },
        {
          t: 'ul',
          items: [
            'Whether the page delivers what the ad promised, in the same words',
            'Product descriptions that match what actually ships',
            'Scientific naming carried through titles, headings and image alt text',
            'Research-use wording present where it belongs, on product pages and site wide',
            'A clear business identity, with real contact routes',
            'Published refund, shipping, terms and privacy pages that match actual practice',
            'No outcome language, including in older blog posts the ad does not point to',
          ],
        },
        { t: 'p', text: 'Deeper build work, catalogue structure and full site architecture belong to our [website development service](/services/website-development), which has its own page. We will tell you which category your fixes fall into before any work starts.' },
      ],
    },
    {
      eyebrow: 'Restrictions',
      title: 'When an advertising account gets restricted',
      blocks: [
        { t: 'p', text: 'If you are reading this because something is already disabled, start here.' },
        { t: 'p', text: 'A restriction is a decision with a stated reason attached. Meta notifies the advertiser by email and publishes the rejection reason in Business Support Home, where an advertiser can revise the ad, create a new one, or request another review if they believe the decision was wrong. The appeal route exists and it is the route to use.' },
        { t: 'p', text: 'What a sensible review looks like:' },
        {
          t: 'ol',
          items: [
            'Read the actual notice. The stated policy is the only reliable signal of what triggered it',
            'Work out which asset is implicated, meaning the ad, the page, the account or the business',
            'Look honestly at whether the concern is correct, because often part of it is',
            'Fix the real problem before appealing, since appealing an unchanged file rarely helps',
            'Submit an accurate appeal that addresses the stated reason and nothing else',
            'Rebuild the account structure so the same pattern is not repeated',
          ],
        },
        { t: 'p', text: 'Four things we will not do, and will not help with. We will not create replacement accounts to get around a restriction. We will not conceal who owns a business. We will not submit an appeal that misrepresents what happened. And we will not promise reinstatement, because that decision belongs to the platform and nobody outside it can commit to the outcome.' },
        { t: 'p', text: 'A restriction that follows a genuine policy problem can sometimes be resolved by fixing the problem. A restriction on a business the platform has decided it does not want may not be resolvable at all. Both outcomes are real and we will give you our honest read of which one you are looking at.' },
      ],
    },
    {
      eyebrow: 'Ownership',
      title: 'Who owns the account, the pixel and the data',
      blocks: [
        { t: 'p', text: 'You do. All of it.' },
        { t: 'p', text: 'Your business owns its Business Manager, its advertising accounts, its pixel and its campaign data. We work through partner access granted by you, which you can revoke at any time. Nothing is held in our name on your behalf.' },
        { t: 'p', text: 'We do not offer agency-owned advertising accounts, and we do not place clients on whitelisted or pre-warmed accounts. Those arrangements are common in this category and they are sold as a way to reduce enforcement risk. Look at what they actually do. Your traffic runs on an asset you do not control, your performance history accrues to somebody else, and if the relationship ends you start from nothing. The enforcement risk has not been removed. It has been moved somewhere you cannot see it.' },
        { t: 'p', text: 'What this means in practice:' },
        {
          t: 'table',
          header: ['', 'Our arrangement'],
          rows: [
            ['Business Manager', 'Yours, in your name'],
            ['Advertising accounts', 'Yours'],
            ['Pixel and measurement data', 'Yours'],
            ['Billing', 'Your payment method, your invoices from the platform'],
            ['Campaign history and learnings', 'Stay in your account'],
            ['Our access', 'Partner access you grant, and can withdraw'],
            ['If we stop working together', 'You keep the account, the data and the history'],
          ],
        },
        { t: 'p', text: 'This is the question we would tell anyone to ask an agency first, including about us. If the answer is that the agency owns the account, every other promise depends on a relationship rather than on an asset you hold.' },
      ],
    },
    {
      eyebrow: 'Owned Channels',
      title: 'What runs when paid traffic stops',
      blocks: [
        { t: 'p', text: 'Paid acquisition in this category carries a risk that most categories do not. Accounts can be restricted for reasons you did not cause and cannot appeal successfully. A business that sells only through paid social has one hinge holding the door.' },
        { t: 'p', text: 'The sensible answer is not to abandon paid. It is to build something alongside it that a platform decision cannot switch off.' },
        { t: 'p', text: 'Three channels do that work, and each is its own service at 99 Purity Wholesale rather than part of an advertising package:' },
        { t: 'lead', label: 'Email and SMS marketing.', text: 'Reorder reminders, product-line updates and documentation follow-ups to customers who have already opted in. The list is yours, and it survives an advertising restriction intact.' },
        { t: 'lead', label: 'SEO, GEO and AEO.', text: 'Technical and content work so the brand is findable in search engines, generative search and answer engines. Slower to build and harder to lose.' },
        { t: 'lead', label: 'Newsletter and industry sponsorships.', text: 'Placement in front of audiences that already exist, outside the ad platforms entirely.' },
        { t: 'p', text: 'A caution worth stating, because the industry oversells this. None of these channels is ban-proof. Email providers enforce their own acceptable-use rules. Search visibility can fall. Sponsorship placements get declined for the same category reasons ads do. What these channels give you is a second and third route to the same customers, not immunity.' },
        { t: 'p', text: 'Ask us which of them fits your stage, and we will tell you honestly if the answer is none of them yet.' },
      ],
    },
    {
      eyebrow: 'Process',
      title: 'How the work runs',
      blocks: [
        { t: 'p', text: 'No two of these engagements start the same way, because a brand already running ads has different problems from one that has never tried.' },
        { t: 'lead', label: 'We look at what you have.', text: 'Your website, your catalogue, your current or previous advertising, and whatever restriction history exists. If something is already disabled, that comes first.' },
        { t: 'lead', label: 'We tell you what that review showed.', text: 'A plain list of what would need to change before a reviewer sees it, separated into what is required, what is advisable, and what is your call.' },
        { t: 'lead', label: 'We agree the scope.', text: 'Which channels, what we produce, what you produce, and what sits with another service. You see this in writing before anything is built.' },
        { t: 'lead', label: 'We build the campaigns.', text: 'Creative, account structure and tracking set up inside your own accounts.' },
        { t: 'lead', label: 'We launch where a route exists.', text: 'For some businesses that is all three channels. For others it is one, and we will say which.' },
        { t: 'lead', label: 'We report and adjust.', text: 'Rejections get read rather than resubmitted blindly, because the reason is information about your file.' },
        { t: 'p', text: 'Two honest notes about this sequence. The first two steps are worth doing even if you never hire us, and plenty of businesses stop there and apply elsewhere in better shape. And the launch step depends on platform decisions we do not control, so we will not put a date on it.' },
      ],
    },
    {
      eyebrow: 'Due Diligence',
      title: 'Choosing a peptide marketing agency',
      blocks: [
        { t: 'p', text: 'Buyers in this niche search for whether agencies here are legitimate. That is a reasonable thing to check, and the honest response is to tell you what to check rather than to assert that we pass.' },
        { t: 'p', text: 'There is no objective best peptide marketing agency, and anybody claiming the title is marketing rather than measuring. What exists instead is a short set of answers worth comparing.' },
        { t: 'p', text: 'Ask any agency these, including us.' },
        { t: 'lead', label: 'Who owns the advertising account.', text: 'If the answer is the agency, your history and your data sit with somebody else. Ask what happens to both if you leave.' },
        { t: 'lead', label: 'What happens when an account is restricted.', text: 'Specific steps, or a promise? A promise of reinstatement is a promise about a platform decision.' },
        { t: 'lead', label: 'Whether they use cloaking or destination switching.', text: 'Some in this category do, and some say so on their own websites. Since platforms state that the ad destination is part of review, this is worth a direct question.' },
        { t: 'lead', label: 'What is guaranteed.', text: 'Approval, rankings, returns and account stability cannot be guaranteed by anybody outside the platform. An agency that guarantees them is telling you something about its accuracy generally.' },
        { t: 'lead', label: 'Where the numbers come from.', text: 'Published performance figures should have a method behind them. Ask what was measured, over what period, and for which kind of business.' },
        { t: 'lead', label: 'Who they are.', text: 'A legal entity, a contactable address, a named person. This is a financial relationship.' },
        { t: 'p', text: 'We will answer all six for our own service when you ask. On the last one, our contact routes are WhatsApp and email, and we will give you the rest in the conversation.' },
      ],
    },
    {
      eyebrow: 'Fit',
      title: 'Who this is for, and who it is not for',
      blocks: [
        {
          t: 'cards',
          cards: [
            {
              title: 'This fits you if',
              items: [
                'You run a legitimate research-use-only peptide business in the United States',
                'You already source through 99 Purity Wholesale and want the advertising handled too',
                'You source elsewhere and want an agency that understands the category',
                'You are getting rejections and cannot work out which part of the file is the problem',
                'Your advertising account has been restricted and you want an honest read of the position',
                'You want to keep ownership of your own accounts and data',
              ],
            },
            {
              title: 'This does not fit you if',
              items: [
                'You sell for human use, or you want to make therapeutic or medical claims',
                'You want guaranteed approval, guaranteed returns or guaranteed account stability',
                'You want cloaking, destination switching or replacement accounts',
                'You are unwilling to change how your site reads when the policy requires it',
                'You are outside the United States, because that is the market we work in',
              ],
            },
          ],
        },
        { t: 'p', text: 'One more. If your plan is for the category problem to be solved without touching the site, this is not that service. The site is a large part of what gets reviewed.' },
      ],
    },
  ],
  faq: {
    eyebrow: '(FAQ)',
    title: 'Questions we get asked',
    subtitle: 'What peptide brands ask before they start advertising, answered against what the platforms actually publish.',
    items: [
      { q: 'Can you advertise peptides on Facebook?', a: 'Sometimes. Meta does not name peptides in its Advertising Standards. It prohibits illicit and recreational drugs and "other unsafe substances, products or supplements, as determined by Meta", which leaves the category inside a discretionary rule. So there is no published route and no published prohibition either. Eligibility is a judgment Meta makes about your business, and it can be revisited after your ads are live.' },
      { q: 'Can you advertise peptides on Google?', a: 'Sometimes, and the policy is stricter in its wording. Google’s healthcare and medicines policy disallows the promotion of certain products "regardless of any claims of legality", and separately disallows promoting speculative or experimental medical treatments. Google also restricts prescription drug terms in ads, landing pages and keywords, so wording and keyword choice are policy decisions.' },
      { q: 'Does Google Ads allow peptides?', a: 'Not as a stated category, and not as a stated prohibition. No peptide appears on Google’s list of unapproved pharmaceuticals and supplements, which lists mostly anabolic steroid product names. That list describes itself as "not an exhaustive list". A compound being absent from it is not permission.' },
      { q: 'Is it legal to advertise peptides in the United States?', a: 'Legality and platform eligibility are two separate questions, and we will not answer the first one for you. Whether a product may lawfully be sold, and on what terms, depends on the product, the claims made, the audience and the jurisdiction, and that is a question for a qualified lawyer. What we can tell you is what the advertising platforms publish as their own rules, which is a commercial policy matter rather than a legal one. A platform can decline a business that is operating entirely lawfully.' },
      { q: 'Can you advertise peptides on TikTok?', a: 'Less often, and we would rather say so than sell you a channel. TikTok’s US healthcare policy is built around regulator-approved categories. Prescription medicine, over-the-counter medicine and medical devices are each allowed with proof of approval and certification from the appropriate regulator and an 18 or older audience. The US table has no row for dietary or healthcare supplements. A category with no published row has no published route.' },
      { q: 'Why do peptide ads get rejected?', a: 'For what the ad says, more often than for the product itself. Working back from what the policies prohibit, the triggers are language implying a human outcome, compounds named by their popular effect, dosage or administration references, personal-result testimonials, before-and-after imagery, and a destination page that does not match the ad. Any one of those turns a research supply ad into a health claim.' },
      { q: 'Does a research-use-only disclaimer make my ads eligible?', a: 'No, and this is the most expensive misunderstanding in the category. Google’s policy disallows certain promotion "regardless of any claims of legality", and a research-use notice is a claim of legality. RUO wording is necessary and it is not sufficient. What moves the outcome is how the whole business presents itself, which is why we spend time on the site rather than only on the ad.' },
      { q: 'Do peptide businesses need LegitScript certification?', a: 'Usually not, and the market is confused about this because agencies state it both ways. Looking at the policies, LegitScript attaches to specific categories. Meta requires active LegitScript certification for pharmaceutical manufacturers, with an alternative internal review route, and for online pharmacies and telehealth providers, and for US addiction treatment advertisers. TikTok requires it for CBD. None of those categories is "research-use-only peptide seller". Ask what your route actually requires before paying for certification you may not need.' },
      { q: 'Is my landing page reviewed as well as my ad?', a: 'Yes. Meta states that review "may include looking at images, video, text and targeting information, as well as an ad’s destination, like a landing page or website." Google restricts prescription drug terms in landing pages as well as ads. Treat the page as part of the submission, and treat changes to it as campaign changes, because ads can be reviewed again after they are live.' },
      { q: 'Can a restricted peptide advertising account be recovered?', a: 'Sometimes, and we will not promise it. There is a real appeal route. Meta notifies advertisers of a rejection by email, publishes the reason in Business Support Home, and allows a request for another review. Where a restriction follows a genuine policy problem, fixing the problem first and appealing accurately is the approach that sometimes works. Where a platform has decided it does not want the business, it may not be recoverable. We will give you our honest read of which one you are facing.' },
      { q: 'Who owns the ad account and the data?', a: 'You do. Your business owns its Business Manager, its advertising accounts, its pixel and its campaign data. We work through partner access that you grant and can revoke. We do not offer agency-owned accounts and we do not use whitelisted or pre-warmed accounts. If our engagement ends, you keep the account, the history and the data.' },
      { q: 'Does 99 Purity Wholesale guarantee advertising approval?', a: 'No. Approval and enforcement are platform decisions, and both Meta and Google write discretion into their own policies. Anyone guaranteeing approval is promising something outside their control. What we commit to is campaigns and pages built against what the platforms publish, and a straight answer when we think a route does not exist.' },
      { q: 'How are fees and advertising budgets structured?', a: 'Your media budget is paid to the platforms from your own payment method, so it never passes through us. Our own fee depends on which channels are in scope, how much creative we produce and whether page work is involved, and we quote it after we have looked at your business. We would rather price the real scope than publish a number that turns out to be wrong for you. Ask on WhatsApp and we will tell you what we would charge for yours.' },
      { q: 'How do I know a peptide marketing agency is legitimate?', a: 'Ask the six questions in the section above, and weigh the answers against what can actually be controlled. An agency that owns your ad account, guarantees approval, publishes performance figures without a method, or will not tell you who it is, has given you useful information. We have tried to write this page so you can check our claims against the platforms’ own policies rather than taking our word for them.' },
    ],
  },
  closing: {
    eyebrow: 'Explore',
    title: 'Related services and what to do next',
    blocks: [
      { t: 'p', text: 'Advertising rarely arrives on its own. These are the pieces that usually sit beside it, and each is a separate service.' },
      { t: 'lead', label: '[Peptide payment processing](/services/payment-processing).', text: 'Taking money is its own problem in this category. Merchant account readiness, secure checkout and backup planning.' },
      { t: 'lead', label: 'Peptide business website development.', text: 'The build side, including catalogue structure and the compliance architecture a reviewer reads.' },
      { t: 'lead', label: '[Research peptide business launch support](/services/launch-support).', text: 'Market entry, product selection and pricing architecture for new operators.' },
      { t: 'lead', label: '[Private label and white label research peptides](/services/private-label).', text: 'If you are building a brand of your own, the brand and the advertising get judged together.' },
      { t: 'lead', label: 'Compliance consulting.', text: 'Standalone review of site, ad and packaging wording against research-use standards, before you publish.' },
      { t: 'lead', label: 'SEO, GEO and AEO and email and SMS marketing.', text: 'For the owned channels described above.' },
    ],
    ctaHeading: 'Start with your website address',
    ctaBody: 'Send us your site and one line about what you sell. We will come back with what we would change before a reviewer sees it, which channels we think have a route for your business, and what the work would involve.',
    disclaimer: 'Peptide advertising and peptide marketing for research-use-only businesses in the United States. We are not a platform, a reseller of advertising accounts, or a law firm. Approval and enforcement are decisions the advertising platforms make about your business.',
  },
  cta: {
    whatsapp: 'Ask about peptide advertising on WhatsApp',
    email: 'Email sales@99puritywholesale.com',
    waMessage: "Hi, I'd like to ask about peptide advertising for my RUO brand.",
  },
};

const es: PageCopy = {
  meta: {
    title: 'Agencia de Marketing de Péptidos para Marcas RUO | 99 Purity',
    description:
      'Una agencia de marketing de péptidos dentro de la cadena de suministro. Publicidad en Meta, Google y TikTok consciente de las políticas para marcas RUO. Las plataformas deciden la aprobación.',
    keywords: [
      'agencia de marketing de péptidos',
      'publicidad de péptidos',
      'anuncios de péptidos',
      'agencia de publicidad de péptidos',
      'publicidad para empresas de péptidos',
      'anuncios de meta para péptidos',
      'anuncios de google para péptidos',
      'cumplimiento publicitario de péptidos',
      'ayuda con cuentas publicitarias restringidas de péptidos',
      'publicidad de péptidos de investigación',
    ],
  },
  breadcrumb: { services: 'Servicios', current: 'Publicidad de Péptidos' },
  hero: {
    eyebrow: 'Publicidad',
    h1: 'Publicidad de Péptidos Desde Dentro de la Cadena de Suministro',
    intro: 'Suministramos péptidos de investigación a las empresas que los venden. Ahora también gestionamos la publicidad.',
    blocks: [
      { t: 'p', text: 'Ese orden importa. Ya sabemos cómo se construye un catálogo RUO, para qué sirve un certificado de análisis y por qué un comprador de investigación no es un consumidor. Ese es un conocimiento que de otro modo se adquiere mientras sus campañas ya están en marcha.' },
      { t: 'p', text: 'Esto es publicidad y marketing de péptidos para marcas de uso exclusivo en investigación en Estados Unidos. Gestionamos campañas en Meta, Google y TikTok, escribimos las creatividades y trabajamos con usted en las páginas a las que apuntan sus anuncios. Usted conserva su propia cuenta publicitaria. La aprobación y la aplicación de normas siguen en manos de las plataformas, y ninguna agencia puede cambiar eso.' },
      { t: 'p', text: 'Abierto a cuentas mayoristas existentes y a cualquier negocio legítimo de péptidos RUO.' },
      { t: 'p', text: 'Envíe la dirección de su sitio web y una línea sobre lo que vende. Con eso basta para empezar.' },
    ],
  },
  sections: [
    {
      eyebrow: 'Política de Plataformas',
      title: 'Se pueden anunciar péptidos en Facebook, Google y TikTok',
      blocks: [
        { t: 'p', text: 'A veces, y las tres plataformas no son iguales. Aquí va la respuesta breve antes del detalle.' },
        { t: 'p', text: 'Ninguna de las tres nombra los péptidos en su política publicitaria publicada. Lo que cada una publica en su lugar es una regla más amplia bajo la que puede caer un vendedor de péptidos de investigación, y cada una se reserva la decisión. Así que la elegibilidad nunca es un hecho establecido sobre el producto. Es un juicio sobre su negocio, emitido por la plataforma, y puede revisarse después de que sus anuncios estén activos.' },
        { t: 'p', text: 'Lo que las tres publican realmente:' },
        {
          t: 'table',
          header: ['', 'Qué alcanzaría a un vendedor de péptidos', 'Nombra los péptidos', 'Vía publicada para esta categoría'],
          rows: [
            ['Google Ads', 'Sustancias no aprobadas, aplicado «independientemente de cualquier afirmación de legalidad». Además, una prohibición aparte de promocionar tratamientos médicos especulativos o experimentales', 'No', 'Ninguna publicada'],
            ['Meta', 'Drogas ilícitas o recreativas y «otras sustancias, productos o suplementos inseguros, según lo determine Meta»', 'No', 'Ninguna publicada para productos químicos de investigación como tales'],
            ['TikTok', 'La tabla sanitaria de EE. UU. cubre medicamentos con receta, medicamentos de venta libre y productos sanitarios, cada uno con aprobación del regulador. No hay fila para suplementos dietéticos o sanitarios', 'No', 'Ninguna publicada'],
          ],
        },
        { t: 'p', text: 'Dos detalles de esas políticas conviene conocerlos antes de gastar nada.' },
        { t: 'p', text: 'La lista de Google de productos farmacéuticos y suplementos no aprobados se describe a sí misma como «una lista no exhaustiva». Da ejemplos, en su mayoría nombres de productos de esteroides anabólicos. Que un compuesto falte de la lista no significa por ello que esté permitido.' },
        { t: 'p', text: 'La redacción de Meta es «según lo determine Meta». Eso es discrecionalidad escrita dentro de la política. Una cuenta puede cumplir cada regla publicada y aun así ser juzgada como insegura.' },
        { t: 'p', text: 'Un límite que no vamos a difuminar. Esto es una lectura de la política publicitaria publicada, no asesoramiento legal. Si sus productos pueden venderse legalmente es una cuestión distinta de si una plataforma aceptará sus anuncios, y depende del producto, de las afirmaciones, del público y de la jurisdicción. Consulte lo primero con un abogado cualificado. Con lo segundo podemos ayudar.' },
      ],
    },
    {
      eyebrow: 'Presentación',
      title: 'Por qué las reglas caen distinto sobre un catálogo de investigación',
      blocks: [
        { t: 'p', text: 'Lea esas tres políticas con atención y algo útil se desprende. La palabra péptido no aparece en ninguna de ellas. De lo que dependen realmente las reglas es de cómo se presenta un negocio.' },
        { t: 'p', text: 'La fórmula de Google es la más clara. La promoción de ciertos productos no está permitida «independientemente de cualquier afirmación de legalidad». Un aviso de uso exclusivo en investigación es una afirmación de legalidad. Describe cómo puede venderse y usarse un producto. No crea elegibilidad publicitaria, y no anula una regla de plataforma.' },
        { t: 'p', text: 'Eso sorprende a la gente, así que conviene decirlo con claridad. La mención RUO es necesaria. No es suficiente. Hemos visto la creencia de que un descargo de responsabilidad zanja la cuestión, y el texto de la política dice lo contrario.' },
        { t: 'p', text: 'Lo que un revisor está sopesando realmente se parece más a esto:' },
        {
          t: 'ul',
          items: [
            'Si la página se lee como un catálogo de suministro para investigación o como una tienda de salud para consumidores',
            'Si los compuestos se nombran científicamente o por el resultado que la gente asocia con ellos',
            'Si algún texto da a entender un beneficio humano, también en títulos, texto alternativo de imágenes y entradas de blog',
            'Si la identidad del negocio es clara y coherente',
            'Si la página de destino coincide con lo que prometió el anuncio',
          ],
        },
        { t: 'p', text: 'Un catálogo de investigación puede suspender esa lectura siendo del todo exacto. Las descripciones de mecanismo tomadas de estudios publicados son escritura científica legítima. La misma frase en una página a la que apunta un anuncio puede leerse como una afirmación de salud para un revisor que trabaja deprisa. El marco del estudio no siempre sobrevive al viaje.' },
        { t: 'p', text: 'Así que la variable controlable es la presentación, no el papeleo. Esa es la parte que trabajamos con usted, y es la parte que se suele saltar, porque implica cambiar el sitio en lugar de cambiar el anuncio.' },
        { t: 'p', text: 'Nuestra [postura sobre el uso en investigación](/compliance) está publicada por si quiere ver cómo lo tratamos.' },
      ],
    },
    {
      eyebrow: 'Canales',
      title: 'Qué hace una agencia de marketing de péptidos, y qué hacemos nosotros',
      blocks: [
        { t: 'p', text: 'Una agencia de marketing de péptidos gestiona la captación de pago para un negocio que la mayoría de las agencias no acepta, y lo hace sin fingir que las restricciones no están ahí. En la práctica eso significa gestión de campañas, creatividades construidas para pasar revisión y atención continua a las páginas a las que apuntan los anuncios.' },
        { t: 'p', text: 'La publicidad para empresas de péptidos es un trabajo más estrecho que el marketing de comercio electrónico general. La segmentación es corriente. La restricción está en todo lo que viene antes.' },
        { t: 'p', text: 'Gestionamos tres canales.' },
        { t: 'h3', text: 'Publicidad en Meta para péptidos' },
        { t: 'p', text: 'Facebook e Instagram se rigen por un único conjunto de Normas de Publicidad. A juzgar por las preguntas que Google muestra junto a este tema, Meta es la plataforma por la que primero preguntan los negocios de péptidos. Meta prohíbe las sustancias, productos o suplementos inseguros según los determine ella misma, lo que deja la categoría permanentemente dentro de una regla discrecional.' },
        { t: 'p', text: 'Construimos campañas para esa realidad. Las creatividades se escriben para pasar la revisión por sí mismas. La estructura de la cuenta se mantiene limpia para que un anuncio rechazado no se lea como un patrón. Y observamos los rechazos como una señal, porque el motivo de un rechazo le dice qué parte del expediente no le gustó al revisor.' },
        { t: 'p', text: 'Lo que no haremos es dirigir su tráfico a través de la cuenta publicitaria de otra persona. Más sobre eso más abajo.' },
        { t: 'h3', text: 'Publicidad en Google para péptidos' },
        { t: 'p', text: 'Aquí el atractivo es la intención de búsqueda. Quien escribe el nombre de un compuesto está más avanzado que quien desliza por un feed. La dificultad es que la política sanitaria y de medicamentos de Google prohíbe las sustancias no aprobadas independientemente de cualquier afirmación de legalidad, y por separado prohíbe promocionar tratamientos médicos especulativos o experimentales.' },
        { t: 'p', text: 'Google también restringe los términos de medicamentos con receta en anuncios, páginas de destino y palabras clave. Eso convierte la selección de palabras clave y la redacción de la página en una cuestión de política y no de rendimiento. Lo tratamos así, y le decimos cuándo un término no compensa el riesgo.' },
        { t: 'h3', text: 'Publicidad en TikTok para péptidos' },
        { t: 'p', text: 'TikTok es la menos asentada de las tres para esta categoría y lo decimos. Su política sanitaria en EE. UU. se organiza en torno a categorías aprobadas por reguladores. Los medicamentos con receta, los de venta libre y los productos sanitarios se permiten cada uno con prueba de aprobación y certificación del regulador correspondiente, con público de 18 años o más. No hay fila publicada para suplementos dietéticos o sanitarios en esa tabla.' },
        { t: 'p', text: 'Una categoría sin fila publicada no es una categoría permitida. Es una categoría sin vía declarada. Ejecutaremos TikTok cuando exista una vía legítima para su negocio, y le diremos cuándo creemos que no la hay.' },
      ],
    },
    {
      eyebrow: 'Creatividades',
      title: 'Creatividades escritas para pasar revisión',
      blocks: [
        { t: 'p', text: 'Los anuncios de péptidos se rechazan por lo que dicen, tanto como por lo que venden. Esa distinción es la útil, porque la redacción es la parte que usted controla.' },
        { t: 'p', text: 'Lea las políticas de las plataformas y los desencadenantes son coherentes. Un anuncio que pasaría por el de una marca de suplementos lleva una frase que da a entender un resultado humano. Un compuesto se nombra por lo que la gente espera que haga. Aparece una imagen de antes y después. Un testimonio describe un resultado personal. Cualquiera de esas cosas convierte un anuncio de suministro para investigación en una afirmación de salud.' },
        { t: 'p', text: 'Las creatividades que sobreviven a la revisión suelen compartir algunas costumbres:' },
        {
          t: 'ul',
          items: [
            'Compuestos nombrados científicamente, en el anuncio y en la página que abre',
            'Ningún lenguaje de dosis, administración o protocolo en ninguna parte',
            'Ninguna afirmación terapéutica, diagnóstica o de resultados, tampoco implícita',
            'Sin testimonios de resultados personales ni imágenes de antes y después',
            'El marco de uso en investigación mantenido en todo el texto, no añadido al final',
            'Afirmaciones que coincidan con lo que realmente dice la página de destino',
          ],
        },
        { t: 'p', text: 'Escribimos según ese estándar porque es el único estándar que se sostiene. Unas creatividades conscientes de la política reducen los rechazos evitables. No garantizan la aprobación, y quien le diga lo contrario está describiendo algo que no controla.' },
        { t: 'p', text: 'Si lo que necesita es una revisión independiente de la redacción de sus anuncios, de los textos de sus fichas y del embalaje frente a los estándares de uso en investigación, eso corresponde a nuestro servicio de consultoría de cumplimiento y no a este. Esta sección cubre las creatividades que producimos mientras gestionamos sus campañas.' },
      ],
    },
    {
      eyebrow: 'Destino',
      title: 'A dónde apuntan los anuncios',
      blocks: [
        { t: 'p', text: 'Aquí está el hecho que cambia cómo debería hacerse este trabajo. Meta declara que su revisión de anuncios «puede incluir el examen de imágenes, vídeo, texto e información de segmentación, así como el destino de un anuncio, como una página de destino o un sitio web».' },
        { t: 'p', text: 'El destino entra en el alcance. No implícitamente, está publicado. Meta también declara que la revisión suele completarse en 24 horas pero puede tardar más, y que los anuncios pueden volver a revisarse después de estar ya en marcha.' },
        { t: 'p', text: 'De ahí se siguen tres cosas.' },
        { t: 'lead', label: 'Su página de destino es parte de su anuncio.', text: 'Un anuncio limpio que apunta a una página que se lee como marketing de salud para consumidores es un envío incoherente. El desajuste es el problema, no cualquiera de las dos mitades por separado.' },
        { t: 'lead', label: 'La aprobación no es permanente.', text: 'Como los anuncios pueden volver a revisarse estando activos, una página editada después del lanzamiento puede afectar a campañas que ya estaban en marcha. Los cambios en el destino deben tratarse como cambios de campaña.' },
        { t: 'lead', label: 'El cloaking no es un método de cumplimiento.', text: 'Mostrar a los revisores una página y a los compradores otra se vende a veces en este sector como una solución técnica. Si el destino forma parte explícitamente de lo que se está revisando, entonces cambiarlo es tergiversar aquello que está bajo revisión. No lo hacemos, no lo configuraremos, y creemos que cualquier agencia que lo ofrezca le está vendiendo un riesgo que ha calculado en su propio margen y no en el suyo.' },
        { t: 'p', text: 'Lo que miramos en sus páginas, antes de enviar nada:' },
        {
          t: 'ul',
          items: [
            'Si la página entrega lo que prometió el anuncio, con las mismas palabras',
            'Descripciones de producto que coincidan con lo que realmente se envía',
            'Nomenclatura científica mantenida en títulos, encabezados y texto alternativo de imágenes',
            'Mención de uso en investigación presente donde corresponde, en páginas de producto y en todo el sitio',
            'Una identidad de negocio clara, con vías de contacto reales',
            'Páginas publicadas de reembolso, envíos, términos y privacidad que coincidan con la práctica real',
            'Ningún lenguaje de resultados, tampoco en entradas de blog antiguas a las que el anuncio no apunta',
          ],
        },
        { t: 'p', text: 'El trabajo de construcción más profundo, la estructura del catálogo y la arquitectura completa del sitio corresponden a nuestro [servicio de desarrollo web](/services/website-development), que tiene su propia página. Le diremos en qué categoría caen sus arreglos antes de empezar ningún trabajo.' },
      ],
    },
    {
      eyebrow: 'Restricciones',
      title: 'Cuando una cuenta publicitaria queda restringida',
      blocks: [
        { t: 'p', text: 'Si está leyendo esto porque algo ya está desactivado, empiece aquí.' },
        { t: 'p', text: 'Una restricción es una decisión con un motivo declarado. Meta notifica al anunciante por correo electrónico y publica el motivo del rechazo en el Servicio de Ayuda para Empresas, donde un anunciante puede corregir el anuncio, crear otro o solicitar una nueva revisión si cree que la decisión fue errónea. La vía de apelación existe y es la vía que hay que usar.' },
        { t: 'p', text: 'Así es como se ve una revisión sensata:' },
        {
          t: 'ol',
          items: [
            'Lea el aviso real. La política declarada es la única señal fiable de qué lo desencadenó',
            'Determine qué activo está implicado, es decir el anuncio, la página, la cuenta o el negocio',
            'Mire con honestidad si la objeción es correcta, porque a menudo parte de ella lo es',
            'Arregle el problema real antes de apelar, ya que apelar un expediente sin cambios rara vez ayuda',
            'Presente una apelación exacta que aborde el motivo declarado y nada más',
            'Reconstruya la estructura de la cuenta para que el mismo patrón no se repita',
          ],
        },
        { t: 'p', text: 'Cuatro cosas que no haremos, y con las que no ayudaremos. No crearemos cuentas de reemplazo para sortear una restricción. No ocultaremos quién es el propietario de un negocio. No presentaremos una apelación que tergiverse lo ocurrido. Y no prometeremos la reactivación, porque esa decisión pertenece a la plataforma y nadie ajeno a ella puede comprometerse con el resultado.' },
        { t: 'p', text: 'Una restricción que sigue a un problema real de política a veces puede resolverse arreglando el problema. Una restricción sobre un negocio que la plataforma ha decidido que no quiere puede no tener solución alguna. Ambos desenlaces son reales y le daremos nuestra lectura honesta de cuál es el suyo.' },
      ],
    },
    {
      eyebrow: 'Propiedad',
      title: 'Quién es dueño de la cuenta, del píxel y de los datos',
      blocks: [
        { t: 'p', text: 'Usted. De todo ello.' },
        { t: 'p', text: 'Su negocio es dueño de su Business Manager, de sus cuentas publicitarias, de su píxel y de los datos de sus campañas. Trabajamos mediante acceso de socio concedido por usted, que puede revocar en cualquier momento. Nada se mantiene a nuestro nombre por cuenta suya.' },
        { t: 'p', text: 'No ofrecemos cuentas publicitarias a nombre de la agencia, y no colocamos clientes en cuentas incluidas en listas blancas ni precalentadas. Esos arreglos son habituales en esta categoría y se venden como una forma de reducir el riesgo de sanción. Mire lo que hacen realmente. Su tráfico circula sobre un activo que usted no controla, su historial de rendimiento se acumula para otra persona, y si la relación termina usted empieza de cero. El riesgo de sanción no se ha eliminado. Se ha movido a un sitio donde usted no puede verlo.' },
        { t: 'p', text: 'Lo que esto significa en la práctica:' },
        {
          t: 'table',
          header: ['', 'Nuestro arreglo'],
          rows: [
            ['Business Manager', 'Suyo, a su nombre'],
            ['Cuentas publicitarias', 'Suyas'],
            ['Píxel y datos de medición', 'Suyos'],
            ['Facturación', 'Su método de pago, sus facturas de la plataforma'],
            ['Historial y aprendizajes de campaña', 'Permanecen en su cuenta'],
            ['Nuestro acceso', 'Acceso de socio que usted concede y puede retirar'],
            ['Si dejamos de trabajar juntos', 'Usted conserva la cuenta, los datos y el historial'],
          ],
        },
        { t: 'p', text: 'Esta es la pregunta que le diríamos a cualquiera que hiciera primero a una agencia, también sobre nosotros. Si la respuesta es que la agencia es dueña de la cuenta, cualquier otra promesa depende de una relación y no de un activo que usted posee.' },
      ],
    },
    {
      eyebrow: 'Canales Propios',
      title: 'Qué sigue funcionando cuando el tráfico de pago se detiene',
      blocks: [
        { t: 'p', text: 'La captación de pago en esta categoría conlleva un riesgo que la mayoría de las categorías no tiene. Las cuentas pueden quedar restringidas por motivos que usted no provocó y que no puede apelar con éxito. Un negocio que vende solo a través de redes sociales de pago tiene una sola bisagra sosteniendo la puerta.' },
        { t: 'p', text: 'La respuesta sensata no es abandonar el pago. Es construir algo junto a él que una decisión de plataforma no pueda apagar.' },
        { t: 'p', text: 'Tres canales hacen ese trabajo, y cada uno es un servicio propio en 99 Purity Wholesale en lugar de formar parte de un paquete publicitario:' },
        { t: 'lead', label: 'Marketing por correo electrónico y SMS.', text: 'Recordatorios de recompra, novedades de la línea de productos y seguimientos de documentación a clientes que ya han dado su consentimiento. La lista es suya, y sobrevive intacta a una restricción publicitaria.' },
        { t: 'lead', label: 'SEO, GEO y AEO.', text: 'Trabajo técnico y de contenido para que la marca sea localizable en buscadores, en la búsqueda generativa y en los motores de respuesta. Más lento de construir y más difícil de perder.' },
        { t: 'lead', label: 'Patrocinios en boletines y en el sector.', text: 'Colocación ante audiencias que ya existen, completamente fuera de las plataformas publicitarias.' },
        { t: 'p', text: 'Una advertencia que conviene decir, porque el sector la sobrevende. Ninguno de estos canales es inmune a un veto. Los proveedores de correo aplican sus propias reglas de uso aceptable. La visibilidad en buscadores puede caer. Las colocaciones de patrocinio se rechazan por los mismos motivos de categoría que los anuncios. Lo que estos canales le dan es una segunda y una tercera vía hacia los mismos clientes, no inmunidad.' },
        { t: 'p', text: 'Pregúntenos cuál de ellos encaja con su etapa, y le diremos con honestidad si la respuesta es que todavía ninguno.' },
      ],
    },
    {
      eyebrow: 'Proceso',
      title: 'Cómo se desarrolla el trabajo',
      blocks: [
        { t: 'p', text: 'No hay dos de estos encargos que empiecen igual, porque una marca que ya está haciendo anuncios tiene problemas distintos de una que nunca lo ha intentado.' },
        { t: 'lead', label: 'Miramos lo que tiene.', text: 'Su sitio web, su catálogo, su publicidad actual o anterior y cualquier historial de restricciones que exista. Si algo ya está desactivado, eso va primero.' },
        { t: 'lead', label: 'Le contamos lo que mostró esa revisión.', text: 'Una lista clara de lo que habría que cambiar antes de que lo vea un revisor, separada en lo que es obligatorio, lo que es aconsejable y lo que queda a su criterio.' },
        { t: 'lead', label: 'Acordamos el alcance.', text: 'Qué canales, qué producimos nosotros, qué produce usted y qué corresponde a otro servicio. Esto lo ve por escrito antes de que se construya nada.' },
        { t: 'lead', label: 'Construimos las campañas.', text: 'Creatividades, estructura de cuenta y seguimiento configurados dentro de sus propias cuentas.' },
        { t: 'lead', label: 'Lanzamos donde existe una vía.', text: 'Para algunos negocios son los tres canales. Para otros es uno, y diremos cuál.' },
        { t: 'lead', label: 'Informamos y ajustamos.', text: 'Los rechazos se leen en lugar de reenviarse a ciegas, porque el motivo es información sobre su expediente.' },
        { t: 'p', text: 'Dos notas honestas sobre esta secuencia. Los dos primeros pasos merecen la pena aunque nunca nos contrate, y bastantes negocios se quedan ahí y solicitan en otro sitio en mejor forma. Y el paso del lanzamiento depende de decisiones de plataforma que no controlamos, así que no le pondremos fecha.' },
      ],
    },
    {
      eyebrow: 'Diligencia Debida',
      title: 'Cómo elegir una agencia de marketing de péptidos',
      blocks: [
        { t: 'p', text: 'Los compradores de este nicho buscan si las agencias de aquí son legítimas. Eso es algo razonable de comprobar, y la respuesta honesta es decirle qué comprobar en lugar de afirmar que nosotros aprobamos.' },
        { t: 'p', text: 'No existe una mejor agencia de marketing de péptidos de forma objetiva, y quien reclame el título está haciendo marketing en lugar de medir. Lo que sí existe es un conjunto corto de respuestas que merece la pena comparar.' },
        { t: 'p', text: 'Haga estas preguntas a cualquier agencia, también a nosotros.' },
        { t: 'lead', label: 'Quién es dueño de la cuenta publicitaria.', text: 'Si la respuesta es la agencia, su historial y sus datos están en manos de otra persona. Pregunte qué pasa con ambos si usted se va.' },
        { t: 'lead', label: 'Qué ocurre cuando una cuenta queda restringida.', text: '¿Pasos concretos, o una promesa? Una promesa de reactivación es una promesa sobre una decisión de plataforma.' },
        { t: 'lead', label: 'Si usan cloaking o cambio de destino.', text: 'Algunos en esta categoría lo hacen, y algunos lo dicen en sus propios sitios web. Dado que las plataformas declaran que el destino del anuncio forma parte de la revisión, esto merece una pregunta directa.' },
        { t: 'lead', label: 'Qué está garantizado.', text: 'La aprobación, el posicionamiento, el retorno y la estabilidad de la cuenta no los puede garantizar nadie ajeno a la plataforma. Una agencia que los garantiza le está diciendo algo sobre su exactitud en general.' },
        { t: 'lead', label: 'De dónde salen los números.', text: 'Las cifras de rendimiento publicadas deberían tener un método detrás. Pregunte qué se midió, durante cuánto tiempo y para qué tipo de negocio.' },
        { t: 'lead', label: 'Quiénes son.', text: 'Una entidad legal, una dirección de contacto, una persona con nombre. Esto es una relación financiera.' },
        { t: 'p', text: 'Responderemos las seis sobre nuestro propio servicio cuando lo pida. Sobre la última, nuestras vías de contacto son WhatsApp y correo electrónico, y el resto se lo daremos en la conversación.' },
      ],
    },
    {
      eyebrow: 'Encaje',
      title: 'Para quién es esto y para quién no',
      blocks: [
        {
          t: 'cards',
          cards: [
            {
              title: 'Esto le encaja si',
              items: [
                'Dirige un negocio legítimo de péptidos de uso exclusivo en investigación en Estados Unidos',
                'Ya se abastece a través de 99 Purity Wholesale y quiere que también se gestione la publicidad',
                'Se abastece en otro sitio y quiere una agencia que entienda la categoría',
                'Está recibiendo rechazos y no logra averiguar qué parte del expediente es el problema',
                'Su cuenta publicitaria ha quedado restringida y quiere una lectura honesta de la situación',
                'Quiere conservar la propiedad de sus propias cuentas y datos',
              ],
            },
            {
              title: 'Esto no le encaja si',
              items: [
                'Vende para uso humano, o quiere hacer afirmaciones terapéuticas o médicas',
                'Quiere aprobación garantizada, retorno garantizado o estabilidad de cuenta garantizada',
                'Quiere cloaking, cambio de destino o cuentas de reemplazo',
                'No está dispuesto a cambiar cómo se lee su sitio cuando la política lo exige',
                'Está fuera de Estados Unidos, porque ese es el mercado en el que trabajamos',
              ],
            },
          ],
        },
        { t: 'p', text: 'Una más. Si su plan es que el problema de categoría se resuelva sin tocar el sitio, este no es ese servicio. El sitio es una gran parte de lo que se revisa.' },
      ],
    },
  ],
  faq: {
    eyebrow: '(FAQ)',
    title: 'Preguntas que nos hacen',
    subtitle: 'Lo que preguntan las marcas de péptidos antes de empezar a anunciarse, respondido frente a lo que las plataformas publican realmente.',
    items: [
      { q: '¿Se pueden anunciar péptidos en Facebook?', a: 'A veces. Meta no nombra los péptidos en sus Normas de Publicidad. Prohíbe las drogas ilícitas y recreativas y «otras sustancias, productos o suplementos inseguros, según lo determine Meta», lo que deja la categoría dentro de una regla discrecional. Así que no hay vía publicada ni prohibición publicada tampoco. La elegibilidad es un juicio que Meta emite sobre su negocio, y puede revisarse después de que sus anuncios estén activos.' },
      { q: '¿Se pueden anunciar péptidos en Google?', a: 'A veces, y la política es más estricta en su redacción. La política sanitaria y de medicamentos de Google prohíbe la promoción de ciertos productos «independientemente de cualquier afirmación de legalidad», y por separado prohíbe promocionar tratamientos médicos especulativos o experimentales. Google también restringe los términos de medicamentos con receta en anuncios, páginas de destino y palabras clave, así que la redacción y la elección de palabras clave son decisiones de política.' },
      { q: '¿Google Ads permite los péptidos?', a: 'No como categoría declarada, y tampoco como prohibición declarada. Ningún péptido aparece en la lista de Google de productos farmacéuticos y suplementos no aprobados, que recoge sobre todo nombres de productos de esteroides anabólicos. Esa lista se describe a sí misma como «una lista no exhaustiva». Que un compuesto esté ausente de ella no es un permiso.' },
      { q: '¿Es legal anunciar péptidos en Estados Unidos?', a: 'La legalidad y la elegibilidad en la plataforma son dos cuestiones distintas, y la primera no se la vamos a responder. Si un producto puede venderse legalmente, y en qué términos, depende del producto, de las afirmaciones que se hagan, del público y de la jurisdicción, y esa es una cuestión para un abogado cualificado. Lo que sí podemos decirle es qué publican las plataformas publicitarias como sus propias reglas, que es un asunto de política comercial y no legal. Una plataforma puede rechazar a un negocio que opera de forma enteramente legal.' },
      { q: '¿Se pueden anunciar péptidos en TikTok?', a: 'Con menos frecuencia, y preferimos decirlo a venderle un canal. La política sanitaria de TikTok en EE. UU. se construye en torno a categorías aprobadas por reguladores. Los medicamentos con receta, los de venta libre y los productos sanitarios se permiten cada uno con prueba de aprobación y certificación del regulador correspondiente y público de 18 años o más. La tabla de EE. UU. no tiene fila para suplementos dietéticos o sanitarios. Una categoría sin fila publicada no tiene vía publicada.' },
      { q: '¿Por qué se rechazan los anuncios de péptidos?', a: 'Por lo que dice el anuncio, más a menudo que por el producto en sí. Reconstruyendo a partir de lo que prohíben las políticas, los desencadenantes son el lenguaje que da a entender un resultado humano, los compuestos nombrados por su efecto popular, las referencias a dosis o administración, los testimonios de resultados personales, las imágenes de antes y después y una página de destino que no coincide con el anuncio. Cualquiera de esas cosas convierte un anuncio de suministro para investigación en una afirmación de salud.' },
      { q: '¿Un descargo de uso exclusivo en investigación hace elegibles mis anuncios?', a: 'No, y este es el malentendido más caro de la categoría. La política de Google prohíbe cierta promoción «independientemente de cualquier afirmación de legalidad», y un aviso de uso en investigación es una afirmación de legalidad. La mención RUO es necesaria y no es suficiente. Lo que mueve el resultado es cómo se presenta el negocio entero, razón por la cual dedicamos tiempo al sitio y no solo al anuncio.' },
      { q: '¿Los negocios de péptidos necesitan la certificación LegitScript?', a: 'Normalmente no, y el mercado está confundido con esto porque las agencias lo afirman en ambos sentidos. Mirando las políticas, LegitScript se vincula a categorías concretas. Meta exige certificación LegitScript activa a los fabricantes farmacéuticos, con una vía alternativa de revisión interna, y a las farmacias en línea y proveedores de telesalud, y a los anunciantes de tratamiento de adicciones en EE. UU. TikTok la exige para el CBD. Ninguna de esas categorías es «vendedor de péptidos de uso exclusivo en investigación». Pregunte qué exige realmente su vía antes de pagar por una certificación que quizá no necesite.' },
      { q: '¿Se revisa mi página de destino además de mi anuncio?', a: 'Sí. Meta declara que la revisión «puede incluir el examen de imágenes, vídeo, texto e información de segmentación, así como el destino de un anuncio, como una página de destino o un sitio web». Google restringe los términos de medicamentos con receta en las páginas de destino además de en los anuncios. Trate la página como parte del envío, y trate sus cambios como cambios de campaña, porque los anuncios pueden volver a revisarse una vez activos.' },
      { q: '¿Se puede recuperar una cuenta publicitaria de péptidos restringida?', a: 'A veces, y no lo vamos a prometer. Existe una vía de apelación real. Meta notifica a los anunciantes el rechazo por correo electrónico, publica el motivo en el Servicio de Ayuda para Empresas y permite solicitar una nueva revisión. Cuando una restricción sigue a un problema real de política, arreglar primero el problema y apelar con exactitud es el enfoque que a veces funciona. Cuando una plataforma ha decidido que no quiere el negocio, puede no ser recuperable. Le daremos nuestra lectura honesta de a cuál de los dos se enfrenta.' },
      { q: '¿Quién es dueño de la cuenta publicitaria y de los datos?', a: 'Usted. Su negocio es dueño de su Business Manager, de sus cuentas publicitarias, de su píxel y de los datos de sus campañas. Trabajamos mediante acceso de socio que usted concede y puede revocar. No ofrecemos cuentas a nombre de la agencia y no usamos cuentas en listas blancas ni precalentadas. Si nuestro encargo termina, usted conserva la cuenta, el historial y los datos.' },
      { q: '¿99 Purity Wholesale garantiza la aprobación publicitaria?', a: 'No. La aprobación y la aplicación de normas son decisiones de las plataformas, y tanto Meta como Google escriben discrecionalidad dentro de sus propias políticas. Quien garantice la aprobación está prometiendo algo fuera de su control. A lo que nos comprometemos es a campañas y páginas construidas frente a lo que las plataformas publican, y a una respuesta clara cuando creemos que no existe una vía.' },
      { q: '¿Cómo se estructuran los honorarios y los presupuestos publicitarios?', a: 'Su presupuesto de medios se paga a las plataformas desde su propio método de pago, así que nunca pasa por nosotros. Nuestro propio honorario depende de qué canales entran en el alcance, de cuántas creatividades producimos y de si hay trabajo de páginas implicado, y lo presupuestamos después de haber mirado su negocio. Preferimos poner precio al alcance real que publicar una cifra que resulte equivocada para usted. Pregunte por WhatsApp y le diremos cuánto cobraríamos por el suyo.' },
      { q: '¿Cómo sé si una agencia de marketing de péptidos es legítima?', a: 'Haga las seis preguntas de la sección anterior, y sopese las respuestas frente a lo que realmente se puede controlar. Una agencia que es dueña de su cuenta publicitaria, que garantiza la aprobación, que publica cifras de rendimiento sin método o que no le dice quién es, le ha dado información útil. Hemos intentado escribir esta página para que pueda comprobar nuestras afirmaciones frente a las propias políticas de las plataformas en lugar de creernos sin más.' },
    ],
  },
  closing: {
    eyebrow: 'Explorar',
    title: 'Servicios relacionados y qué hacer a continuación',
    blocks: [
      { t: 'p', text: 'La publicidad rara vez llega sola. Estas son las piezas que suelen acompañarla, y cada una es un servicio aparte.' },
      { t: 'lead', label: '[Procesamiento de pagos para péptidos](/services/payment-processing).', text: 'Cobrar es un problema propio en esta categoría. Preparación de la cuenta de comercio, checkout seguro y planificación de respaldo.' },
      { t: 'lead', label: 'Desarrollo web para negocios de péptidos.', text: 'El lado de la construcción, incluida la estructura del catálogo y la arquitectura de cumplimiento que lee un revisor.' },
      { t: 'lead', label: '[Apoyo al lanzamiento de negocios de péptidos de investigación](/services/launch-support).', text: 'Entrada al mercado, selección de productos y arquitectura de precios para nuevos operadores.' },
      { t: 'lead', label: '[Péptidos de investigación de marca propia y marca blanca](/services/private-label).', text: 'Si está construyendo una marca propia, la marca y la publicidad se juzgan juntas.' },
      { t: 'lead', label: 'Consultoría de cumplimiento.', text: 'Revisión independiente de la redacción del sitio, de los anuncios y del embalaje frente a los estándares de uso en investigación, antes de publicar.' },
      { t: 'lead', label: 'SEO, GEO y AEO y marketing por correo electrónico y SMS.', text: 'Para los canales propios descritos más arriba.' },
    ],
    ctaHeading: 'Empiece por la dirección de su sitio web',
    ctaBody: 'Envíenos su sitio y una línea sobre lo que vende. Le responderemos con lo que cambiaríamos antes de que lo vea un revisor, qué canales creemos que tienen una vía para su negocio y qué implicaría el trabajo.',
    disclaimer: 'Publicidad y marketing de péptidos para negocios de uso exclusivo en investigación en Estados Unidos. No somos una plataforma, ni un revendedor de cuentas publicitarias, ni un despacho de abogados. La aprobación y la aplicación de normas son decisiones que las plataformas publicitarias toman sobre su negocio.',
  },
  cta: {
    whatsapp: 'Consultar sobre publicidad de péptidos por WhatsApp',
    email: 'Escribir a sales@99puritywholesale.com',
    waMessage: 'Hola, me gustaría consultar sobre publicidad de péptidos para mi marca RUO.',
  },
};

export const CONTENT: Record<'en' | 'es', PageCopy> = { en, es };
export default CONTENT;
