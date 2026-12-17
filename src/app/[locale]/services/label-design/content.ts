/**
 * Copy for /services/label-design, in English and Spanish.
 *
 * The English is reproduced from 99pw-label-design-PUBLISH.json (generated
 * 2026-12-17), with three sentences added by owner instruction so the remaining
 * internal links have anchor wording to attach to. Those three are marked with
 * an ADDED comment below; everything else is the approved copy unchanged.
 *
 * The Spanish is a faithful translation of that English. It introduces no claim
 * the English does not make, and it keeps every hedge, denial and disclaimer.
 *
 * Inline links are written as [label](/href) and resolved by renderInlineLinks,
 * which keeps a per-render ledger so one page never links the same destination
 * twice, and which prefixes internal hrefs with the active locale.
 */

export type Block = { t: 'p'; text: string } | { t: 'h3'; text: string };

export type Section = {
  /** Stable id from the source file, used as the React key and the diagram anchor. */
  id: string;
  title: string;
  blocks: Block[];
  /** Secondary CTA rendered under the section, per ctaPlacement in the source file. */
  cta?: string;
};

export type PageCopy = {
  meta: { title: string; description: string; ogTitle: string; ogImageAlt: string };
  hero: { eyebrow: string; h1: string; intro: string[] };
  cta: { whatsapp: string; email: string; waMessage: string };
  breadcrumb: { home: string; services: string; current: string };
  sections: Section[];
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  closing: { lead: string; blocks: { text: string }[] };
  schema: { serviceName: string; serviceType: string; serviceDescription: string };
  diagrams: Record<'s3' | 's4a' | 's4b' | 's5', { src: string; alt: string }>;
  /** Legend strings for the generated Open Graph card. */
  og: { bleed: [string, string]; trim: [string, string]; safe: [string, string] };
};

const EN: PageCopy = {
  meta: {
    title: 'Peptide Label Design and Print-Ready Artwork | 99 Purity',
    description:
      'Peptide vial label design and print-ready files for research brands. Dielines, bleed, CMYK, AI, EPS, SVG and PDF included. We design, you arrange printing.',
    ogTitle: 'Peptide Label Design and Print-Ready Artwork',
    ogImageAlt: 'Diagram of a peptide vial label showing trim line, bleed area and safe margin',
  },
  hero: {
    eyebrow: 'Label Design',
    h1: 'Peptide Label Design and Print-Ready Artwork Files',
    intro: [
      'We design labels for research peptide products and hand you the files your printer needs. Vial labels, box artwork, logos and brand guidelines, prepared to print specification.',
      'You get editable source files and print-ready PDFs that you own. Printing is arranged by you, with whichever printer you choose.',
      'Tell us how many SKUs you have and what your vials look like. We will come back with scope and a price.',
    ],
  },
  cta: {
    whatsapp: 'Message us on WhatsApp',
    email: 'Email sales@99puritywholesale.com',
    waMessage:
      'Hello, I would like to ask about peptide label design. Here is my SKU list and my vial details:',
  },
  breadcrumb: { home: 'Home', services: 'Services', current: 'Peptide Label Design' },
  sections: [
    {
      id: 's1',
      title: 'What this service covers',
      blocks: [
        {
          t: 'p',
          text: 'We design the artwork for research peptide products and deliver finished production files.',
        },
        {
          t: 'p',
          text: 'Most buyers arrive here from one of two places. Either they have a new product line and nothing to print. Or they have labels put together quickly, which no longer match the standard of the product inside.',
        },
        {
          t: 'p',
          text: 'That covers vial labels, box and carton artwork, logo and visual identity work, and brand guidelines that keep a product line looking consistent. Peptide label design services are often sold bundled with a print order. This one is not. The design is the product, and the files are yours.',
        },
        {
          t: 'p',
          text: 'We package research compounds under customer brands every day. So we know what a label has to carry, and how little room a vial gives you.',
        },
      ],
    },
    {
      id: 's2',
      title: 'What you receive',
      cta: 'Send us your SKU list and vial details',
      blocks: [
        {
          t: 'p',
          text: 'Every project ends with a file set, not a picture in an email. Here is what is included.',
        },
        { t: 'h3', text: 'Artwork files' },
        {
          t: 'p',
          text: 'Vial label artwork, sized to the vial you actually use. Box and carton artwork where your product ships in one. Logo and visual identity work if you need it. Brand guidelines covering color, type and spacing, so future labels match the ones we make now. Guidelines matter most when somebody else edits your artwork later, whether that is an in-house hire or a printer making a small change.',
        },
        {
          t: 'p',
          text: 'Packaging mockups are included too. A mockup is a visual of how the finished product looks with the artwork applied, which helps when you are deciding between options.',
        },
        { t: 'h3', text: 'Editable source files' },
        {
          t: 'p',
          text: 'You receive the working files, in AI, EPS and SVG format. These are vector files, which means the artwork is built from shapes and curves rather than pixels. Vector artwork scales to any size without going blurry, and it can be edited later.',
        },
        {
          t: 'p',
          text: 'Owning these matters. If you change printers, or add a SKU next year, you are not starting again and you are not asking us for permission.',
        },
        { t: 'h3', text: 'Print-ready PDF' },
        {
          t: 'p',
          text: 'You also receive a print-ready PDF for each label. That is the file your printer opens. It carries the dieline, the bleed, the trim marks and the color setup, which the next sections explain.',
        },
      ],
    },
    {
      id: 's3',
      title: 'Designing for a peptide vial',
      blocks: [
        {
          t: 'p',
          text: 'A peptide vial is a small, curved surface with a lot of required information competing for space. That is the whole design problem, and it is what makes peptide vial label design its own discipline rather than general product design.',
        },
        { t: 'h3', text: 'Fitting the vial' },
        {
          t: 'p',
          text: 'Vial dimensions decide everything else. A label that looks balanced on screen can wrap awkwardly on glass, or sit too close to the crimp.',
        },
        {
          // ADDED by owner instruction: final sentence, to carry the /products link.
          t: 'p',
          text: 'We ask for your vial dimensions at the start rather than assuming a standard size. Vials vary between suppliers, and the label has to fit the one you actually use. The same variation runs through [our catalog](/products).',
        },
        { t: 'h3', text: 'Information hierarchy' },
        {
          t: 'p',
          text: 'Hierarchy means deciding what a reader sees first, second and third. On a peptide label that order is not a style choice. It decides whether somebody can confirm what is in their hand in a few seconds.',
        },
        {
          t: 'p',
          text: 'Product name and identifier, concentration, lot or batch number, storage conditions and the research-use statement all have to be present and findable. Buyers in this category check lot numbers against a certificate of analysis. If the lot number is hard to find, the label has failed at its job.',
        },
        { t: 'h3', text: 'Readability at small sizes' },
        {
          t: 'p',
          text: 'Type that reads well in a design file can disappear at vial scale. We set minimum sizes, keep contrast high, and test how the label reads at actual size rather than zoomed in.',
        },
        { t: 'p', text: 'Small labels also punish clutter. Taking something off is often the fix.' },
        {
          t: 'p',
          text: 'Storage conditions matter here too. Research compounds often sit refrigerated or frozen, and a label that comes out of cold storage can carry condensation or frost. We design with that in mind, keeping critical text away from areas most likely to be handled or wiped. Material and adhesive choice belongs to your printer, and it is worth asking them about it early.',
        },
      ],
    },
    {
      id: 's4',
      title: 'Dielines, bleed and trim',
      blocks: [
        {
          // ADDED by owner instruction: final sentence, to carry the /glossary link.
          t: 'p',
          text: 'These three terms decide whether a printed label comes out clean. Most label buyers meet them for the first time when a printer asks for them. Our [research glossary](/glossary) explains these and the other terms used across this site.',
        },
        { t: 'h3', text: 'What a dieline is' },
        {
          t: 'p',
          text: 'A dieline is the outline that shows where the label will be cut. It is a separate layer in the artwork file, drawn to the exact shape and size of the finished label.',
        },
        {
          t: 'p',
          text: 'Without one, the printer is guessing at the shape. With one, the cut matches the design. We build the dieline into every label file we deliver.',
        },
        {
          t: 'p',
          text: 'Dielines also matter when a label is not a plain rectangle. Rounded corners, a tab for a tamper seal, or a wrap that meets itself all need the shape drawn before anything is printed.',
        },
        { t: 'h3', text: 'Why bleed and trim exist' },
        {
          t: 'p',
          text: 'Cutting is never perfect. Machines drift by a fraction of a millimeter, and that fraction shows up as a white sliver along one edge.',
        },
        {
          t: 'p',
          text: 'Bleed is the answer. It means extending the background artwork past the cut line, so a slight drift still cuts through color rather than paper. Trim is the line where the cut is meant to land. We set both, and we keep important content away from the edge so nothing gets clipped.',
        },
      ],
    },
    {
      id: 's5',
      title: 'Color, barcodes and file formats',
      blocks: [
        { t: 'h3', text: 'CMYK and color' },
        {
          t: 'p',
          text: 'CMYK stands for cyan, magenta, yellow and black, the four inks most printers use. Screens build color from light, printers build it from ink, so the two do not match exactly.',
        },
        {
          t: 'p',
          text: 'We prepare artwork in CMYK so what you approve is closer to what comes off the press. Brand colors get checked for how they behave in print, and we will tell you when a color is going to shift.',
        },
        { t: 'h3', text: 'Barcode placement' },
        {
          t: 'p',
          text: 'A barcode needs clear space around it and enough contrast to scan. On a vial label there is rarely a spare corner, so placement gets decided alongside everything else rather than at the end.',
        },
        {
          t: 'p',
          text: 'We integrate barcodes into the artwork and keep the quiet zone intact. You supply the barcode data or the symbol itself.',
        },
        {
          t: 'p',
          text: 'QR codes work the same way. Some brands link one to a [certificate of analysis](/certificates-of-analysis), so a buyer can check purity against the lot in their hand. If you want that, tell us where the code should point and we will design the space for it.',
        },
        { t: 'h3', text: 'Which formats you get' },
        {
          t: 'p',
          text: 'AI, EPS and SVG for editing, and a print-ready PDF for production. Between them, those four cover what a printer will ask for and what a future designer will need.',
        },
        {
          t: 'p',
          text: 'If your printer wants something specific, tell us during the project and we will prepare it where we can. Asking them early is always cheaper than asking them late.',
        },
      ],
    },
    {
      id: 's6',
      title: 'Box artwork and mockups',
      blocks: [
        {
          t: 'p',
          text: 'Where your product ships in a box, the box is part of the brand. Peptide packaging design and label design are usually treated as separate jobs, which is how a product ends up looking assembled from parts. We design carton and shipper artwork in the same system as the label, so the two read as one product.',
        },
        {
          t: 'p',
          text: 'That work covers layout, panel content, logo placement and finish direction. As with labels, you receive editable files and a print-ready PDF, plus a mockup so you can see it assembled before anything is produced.',
        },
        {
          t: 'p',
          text: 'Panel content is worth planning rather than filling. A carton has more room than a vial. It is where storage guidance, handling notes and the research-use statement can be set out properly. Shipper artwork is usually plainer, since its job is to travel without advertising what is inside.',
        },
        {
          t: 'p',
          text: 'We design the artwork. The physical cartons and shippers are produced by your chosen supplier.',
        },
      ],
    },
    {
      id: 's7',
      title: 'How the work runs',
      blocks: [
        { t: 'h3', text: 'What you send us' },
        {
          t: 'p',
          text: 'A short brief gets a project moving. Your SKU list, your vial dimensions, any brand assets you already have, and the label information each product needs.',
        },
        {
          t: 'p',
          text: 'If you have a printer already, their specification helps. If you do not, we design to standard print practice and you can take the files to any printer later.',
        },
        { t: 'h3', text: 'What we send back' },
        {
          t: 'p',
          text: 'First a design direction for the line, then artwork for review, then the final file set once you are happy. Peptide label design runs as a project rather than a subscription, and the scope is agreed in writing before work starts.',
        },
        {
          t: 'p',
          text: 'Review happens on real artwork at real size, not on a concept board. You see the label as it will print, including the dieline and the bleed. So there are no surprises when the files reach a printer.',
        },
        {
          t: 'p',
          text: 'Revision rounds and timings are set in that scope. We do not publish a standard figure for either, because project size here varies more than a number would suggest.',
        },
      ],
    },
    {
      id: 's8',
      title: 'Preparing files for your printer',
      cta: 'Ask us what your project would involve',
      blocks: [
        {
          t: 'p',
          text: 'A print-ready file is one a printer can run without sending it back. Getting there is most of the technical work.',
        },
        { t: 'h3', text: 'What your printer confirms' },
        {
          t: 'p',
          text: 'Your printer is the authority on their own machines. Before production they will normally confirm the material, the finish, the color handling and how the label is cut.',
        },
        {
          t: 'p',
          text: 'We prepare files to standard print practice and include the dieline, bleed and trim they will look for. If they want a change, send it to us and we will adjust the files.',
        },
        { t: 'h3', text: 'Why specifications differ' },
        {
          t: 'p',
          text: 'Two printers can ask for different things. Presses differ, materials differ, and a label stock that suits a refrigerated vial may not suit a dry carton.',
        },
        {
          t: 'p',
          text: 'So we do not claim that one file works everywhere. We claim the files are built properly, and that you own them. Owning them is what lets you move between printers at all.',
        },
      ],
    },
    {
      id: 's9',
      title: 'Design is not printing',
      blocks: [
        {
          t: 'p',
          text: 'We design peptide labels and supply print-ready artwork files. We do not print labels, we do not manufacture them, and we do not arrange printing on your behalf.',
        },
        {
          t: 'p',
          text: 'There is no print partner behind this service. You choose your own printer and hold that relationship directly, which also means you control cost, materials and timing.',
        },
        { t: 'p', text: 'What we give you is a file set built to be handed over cleanly.' },
        {
          t: 'p',
          text: 'This also keeps the two decisions separate. Design quality and print quality are judged on different things, and bundling them together makes it harder to change either one later.',
        },
      ],
    },
    {
      id: 's10',
      title: 'Keeping a product line consistent',
      blocks: [
        { t: 'h3', text: 'Shared layout rules' },
        {
          t: 'p',
          text: 'A line of ten compounds should look like a line, not ten separate experiments. We build one layout system and apply it across every SKU.',
        },
        {
          t: 'p',
          text: 'That means the same grid, the same type sizes, the same position for the lot number and the research-use statement. A new compound next year drops into the same frame.',
        },
        { t: 'h3', text: 'Telling SKUs apart' },
        {
          t: 'p',
          text: 'Consistency can go too far. If every vial looks identical, somebody will pick up the wrong one.',
        },
        {
          t: 'p',
          text: 'So we build in a difference that is easy to read at a glance, usually color coding or a clear compound identifier. Strength and quantity appear as fields you supply, laid out for clarity. We do not advise on what those values should be.',
        },
      ],
    },
    {
      id: 's11',
      title: 'Research-use-only wording and its limits',
      blocks: [
        { t: 'h3', text: 'What design can do' },
        {
          t: 'p',
          text: 'Research peptide label design has one constraint that general label design does not. The wording has to stay inside research-use framing, on every SKU, every time.',
        },
        {
          t: 'p',
          text: 'Design can present that wording clearly and put it where a reader will see it. It can organize required information so nothing is buried, and it can keep the product looking like what it is.',
        },
        {
          t: 'p',
          text: 'We keep research-use framing consistent across a product line, including on cartons, where it is often forgotten.',
        },
        { t: 'h3', text: 'What design cannot do' },
        {
          t: 'p',
          text: 'A well-designed label does not make a product compliant. Design is not a regulatory review, and we do not offer one.',
        },
        {
          t: 'p',
          text: 'We are not lawyers and this is not legal advice. You are responsible for the accuracy of the product information you supply and for meeting the rules that apply to your business. If you are unsure where your products sit, speak to qualified counsel before you print anything.',
        },
      ],
    },
    {
      id: 's12',
      title: 'Who this is for',
      blocks: [
        {
          // ADDED by owner instruction: final sentence, to carry the /services/launch-support link.
          t: 'p',
          text: 'We do label design for peptide companies operating under [research-use-only terms](/compliance) in the United States. Wholesale accounts, independent brands, catalog operators and new product lines are all eligible. You do not need an existing account with us, and we design for brands we do not manufacture for. If a new line needs more than artwork, [launch support](/services/launch-support) covers the rest.',
        },
        {
          t: 'p',
          text: 'It is not for products sold for human consumption, and it is not for anyone who wants a label that implies therapeutic use. We will decline that work.',
        },
        {
          t: 'p',
          text: 'We also turn down projects where design is not the problem. If your product information is unsettled, or you have not decided what each SKU actually is, artwork will not fix that. We will say so rather than take the brief.',
        },
      ],
    },
    {
      id: 's13',
      title: 'What a project costs',
      blocks: [
        {
          t: 'p',
          text: 'We price each project after we understand its scope, so there is no figure on this page.',
        },
        { t: 'h3', text: 'What the price depends on' },
        {
          t: 'p',
          text: 'SKU count is the main factor. Designing one label and designing a line of twenty are different jobs. The second gets cheaper per label, because the layout system is shared.',
        },
        {
          t: 'p',
          text: 'After that it is whether brand assets already exist, and whether box and carton artwork is included. Needing a full visual identity costs more than working inside one you already have.',
        },
        { t: 'h3', text: 'What to send for a quote' },
        {
          t: 'p',
          text: 'Your SKU list, your vial dimensions, and a line on whether you have existing brand assets. That is enough for us to come back with scope and a price.',
        },
        {
          t: 'p',
          text: 'You will have both before you commit to anything, in writing, with the scope set out item by item.',
        },
      ],
    },
  ],
  faq: {
    eyebrow: 'FAQ',
    title: 'Questions buyers ask',
    items: [
      {
        q: 'What is peptide label design',
        a: 'It is the design of the artwork that goes on a research peptide product, plus the production files a printer needs to make it. That covers vial labels, box and carton artwork, and the brand elements that hold a product line together. The deliverable is a file set rather than a physical label. You take those files to a printer when you are ready.',
      },
      {
        q: 'Do you print physical peptide labels',
        a: 'No. We design labels and supply print-ready artwork files. Printing, materials and physical production are arranged by you with your own printer, and we have no print partner in the background. You keep that relationship, which means you control cost, materials and timing directly.',
      },
      {
        q: 'What files do I receive, and are they editable',
        a: 'You receive editable source files in AI, EPS and SVG, plus a print-ready PDF for each label. The editable files are vector artwork, built from shapes rather than pixels, so they scale cleanly and can be changed later. They are yours to keep. If you change printers or add a product next year, you are not starting over and you are not asking us for the files.',
      },
      {
        q: 'What is a dieline, and why does a peptide vial label need one',
        a: 'A dieline is the outline showing exactly where the label gets cut, drawn as its own layer in the artwork. Without it a printer is working out the shape for itself, which is where odd corners and off-center cuts come from. With it, the cut matches what you approved. Every label file we deliver includes one.',
      },
      {
        q: 'How do bleed and trim affect print-ready artwork',
        a: 'Trim is where the cut is meant to land. Bleed is background artwork extended past that line. A slight drift in cutting then goes through color, instead of leaving a white edge. Cutting machines always drift a little, so artwork without bleed tends to come back with pale slivers along one side. We set both, and keep important content clear of the edge.',
      },
      {
        q: 'What is CMYK, and should label artwork be in CMYK',
        a: 'CMYK means the four printing inks, cyan, magenta, yellow and black. Screens make color with light and presses make it with ink, so a color that glows on a monitor can print duller. Preparing artwork in CMYK means what you approve is closer to what comes off the press. We work in CMYK and flag any brand color likely to shift.',
      },
      {
        q: 'Can a barcode be included in peptide label artwork',
        a: 'Yes. A barcode needs clear space around it and good contrast to scan reliably. On a small vial label that has to be planned, rather than squeezed in at the end. We place it as part of the layout and keep that clear space intact. You supply the barcode data or the symbol, and we integrate it.',
      },
      {
        q: 'What should I send before design begins',
        a: 'Your SKU list, your vial dimensions, any brand assets you already have, and the information each label must carry. If you already have a printer, their specification is useful as well. None of it needs to be tidy. A rough list is enough to start a conversation about scope. If you are still deciding what the product line will include, say so, and we will scope the design around what is settled.',
      },
      {
        q: 'Can several peptide SKUs share a consistent design',
        a: 'Yes, and it is usually cheaper than designing each one separately. We build one layout system, then apply it across the line so the grid, type and field positions stay the same. We also build in a clear way to tell compounds apart, so nobody picks up the wrong vial. New products later drop into the same frame.',
      },
      {
        q: 'How many revisions are included, and how long does design take',
        a: 'Both are agreed in the project scope before work begins, and we do not publish a standard figure for either. Project sizes vary too much for one number to be honest, and a single label is a different job from a line of twenty. You will have the revision rounds and the timeline in writing as part of the scope. Nothing starts until you have agreed to both.',
      },
      {
        q: 'How much does peptide label design cost',
        a: 'We quote per project after we understand the scope, so there is no price on this page. Cost is driven mainly by how many SKUs you have, whether brand assets already exist, and whether box artwork is included. Marketplace listings advertise low starting prices, though those rarely include editable files or print preparation. Send us your SKU list and vial details and we will come back with scope and a price.',
      },
      {
        q: 'Can I use the files with my own printer',
        a: 'Yes, and that is the point of delivering them this way. The files are built to standard print practice and include the dieline, bleed and trim a printer looks for. Your printer remains the authority on their own presses and materials, so they may still ask for a change. Send us what they want and we will adjust the artwork.',
      },
      {
        q: 'Does professional RUO label design guarantee regulatory compliance',
        a: 'No, and anyone telling you otherwise is selling something. Design can present research-use wording clearly and organize required information so it is easy to find. It cannot make a product compliant, and it is not a substitute for legal or regulatory review. You are responsible for the accuracy of the information you supply. Questions about what your products require belong with qualified counsel.',
      },
    ],
  },
  closing: {
    lead: 'Related services and next step',
    blocks: [
      {
        text: '[Private label research peptides](/services/private-label) covers manufacturing and packaging under your brand, and label artwork is part of that process. [Peptide website development](/services/website-development) covers the digital side. All of our services are listed on [the services page](/services).',
      },
      {
        text: 'If you want labels designed, send us your SKU list and your vial dimensions, with a line about your brand. We will come back with scope and a price.',
      },
    ],
  },
  schema: {
    serviceName: 'Peptide Label Design and Print-Ready Artwork',
    serviceType: 'Peptide label design and print-ready artwork',
    serviceDescription:
      'Design of vial labels, box and carton artwork, logo and visual identity, and brand guidelines for research-use-only peptide products, delivered as editable vector files and print-ready PDFs. Physical printing is not included.',
  },
  diagrams: {
    s3: {
      src: '/images/label-design/peptide-label-information-hierarchy.svg',
      alt: 'Information hierarchy on a peptide vial label',
    },
    s4a: {
      src: '/images/label-design/peptide-vial-label-bleed-trim-diagram.svg',
      alt: 'Peptide vial label diagram showing trim line, bleed area and safe margin',
    },
    s4b: {
      src: '/images/label-design/peptide-label-dieline-example.svg',
      alt: 'Example dieline for a peptide vial label',
    },
    s5: {
      src: '/images/label-design/label-artwork-file-formats.svg',
      alt: 'Table of label artwork file formats and their uses',
    },
  },
  og: {
    bleed: ['Bleed', 'Artwork runs past the cut'],
    trim: ['Trim', 'Where the cut is meant to land'],
    safe: ['Safe margin', 'Important content stays inside'],
  },
};

const ES: PageCopy = {
  meta: {
    title: 'Diseño de Etiquetas de Péptidos y Arte para Imprenta | 99 Purity',
    description:
      'Diseño de etiquetas de viales de péptidos y archivos listos para imprenta. Troquel, sangrado, CMYK, AI, EPS, SVG y PDF incluidos. Diseñamos, usted imprime.',
    ogTitle: 'Diseño de Etiquetas de Péptidos y Arte para Imprenta',
    ogImageAlt:
      'Diagrama de una etiqueta de vial de péptidos que muestra la línea de corte, el área de sangrado y el margen seguro',
  },
  hero: {
    eyebrow: 'Diseño de Etiquetas',
    h1: 'Diseño de Etiquetas de Péptidos y Archivos de Arte para Imprenta',
    intro: [
      'Diseñamos etiquetas para productos de péptidos de investigación y le entregamos los archivos que su imprenta necesita. Etiquetas de viales, arte de cajas, logotipos y guías de marca, preparados según la especificación de impresión.',
      'Usted recibe archivos fuente editables y PDF listos para imprenta que le pertenecen. La impresión la gestiona usted, con la imprenta que prefiera.',
      'Díganos cuántos SKU tiene y cómo son sus viales. Le responderemos con el alcance y un precio.',
    ],
  },
  cta: {
    whatsapp: 'Escríbanos por WhatsApp',
    email: 'Correo a sales@99puritywholesale.com',
    waMessage:
      'Hola, quisiera consultar sobre el diseño de etiquetas de péptidos. Esta es mi lista de SKU y los datos de mis viales:',
  },
  breadcrumb: {
    home: 'Inicio',
    services: 'Servicios',
    current: 'Diseño de Etiquetas de Péptidos',
  },
  sections: [
    {
      id: 's1',
      title: 'Qué cubre este servicio',
      blocks: [
        {
          t: 'p',
          text: 'Diseñamos el arte de los productos de péptidos de investigación y entregamos los archivos de producción terminados.',
        },
        {
          t: 'p',
          text: 'La mayoría de los compradores llega aquí desde uno de dos puntos. O tienen una línea de producto nueva y nada que imprimir. O tienen etiquetas hechas con prisa, que ya no están a la altura del producto que contienen.',
        },
        {
          t: 'p',
          text: 'Eso abarca etiquetas de viales, arte de cajas y estuches, trabajo de logotipo e identidad visual, y guías de marca que mantienen coherente el aspecto de una línea de producto. Los servicios de diseño de etiquetas de péptidos suelen venderse junto con un pedido de impresión. Este no. El diseño es el producto, y los archivos son suyos.',
        },
        {
          t: 'p',
          text: 'Envasamos compuestos de investigación bajo marcas de clientes todos los días. Así que sabemos qué tiene que llevar una etiqueta, y lo poco que un vial le deja para hacerlo.',
        },
      ],
    },
    {
      id: 's2',
      title: 'Qué recibe',
      cta: 'Envíenos su lista de SKU y los datos de sus viales',
      blocks: [
        {
          t: 'p',
          text: 'Cada proyecto termina con un conjunto de archivos, no con una imagen en un correo. Esto es lo que incluye.',
        },
        { t: 'h3', text: 'Archivos de arte' },
        {
          t: 'p',
          text: 'Arte de etiqueta de vial, dimensionado al vial que usted realmente usa. Arte de caja y estuche cuando su producto se envía en uno. Trabajo de logotipo e identidad visual si lo necesita. Guías de marca que cubren color, tipografía y espaciado, para que las etiquetas futuras coincidan con las que hacemos ahora. Las guías importan sobre todo cuando otra persona edita su arte más adelante, ya sea alguien que usted contrate o una imprenta que haga un cambio pequeño.',
        },
        {
          t: 'p',
          text: 'Las maquetas de empaque también están incluidas. Una maqueta es una imagen de cómo se ve el producto terminado con el arte aplicado, lo que ayuda cuando está decidiendo entre opciones.',
        },
        { t: 'h3', text: 'Archivos fuente editables' },
        {
          t: 'p',
          text: 'Usted recibe los archivos de trabajo, en formato AI, EPS y SVG. Son archivos vectoriales, lo que significa que el arte está construido con formas y curvas en lugar de píxeles. El arte vectorial se escala a cualquier tamaño sin perder nitidez, y puede editarse después.',
        },
        {
          t: 'p',
          text: 'Que sean suyos importa. Si cambia de imprenta, o añade un SKU el año que viene, no empieza de cero y no nos está pidiendo permiso.',
        },
        { t: 'h3', text: 'PDF listo para imprenta' },
        {
          t: 'p',
          text: 'También recibe un PDF listo para imprenta de cada etiqueta. Ese es el archivo que abre su imprenta. Lleva el troquel, el sangrado, las marcas de corte y la configuración de color, que las siguientes secciones explican.',
        },
      ],
    },
    {
      id: 's3',
      title: 'Diseñar para un vial de péptidos',
      blocks: [
        {
          t: 'p',
          text: 'Un vial de péptidos es una superficie pequeña y curva con mucha información obligatoria compitiendo por el espacio. Ese es todo el problema de diseño, y es lo que convierte el diseño de etiquetas de viales de péptidos en una disciplina propia y no en diseño de producto general.',
        },
        { t: 'h3', text: 'Ajustarse al vial' },
        {
          t: 'p',
          text: 'Las dimensiones del vial deciden todo lo demás. Una etiqueta que se ve equilibrada en pantalla puede envolverse de forma extraña sobre el vidrio, o quedar demasiado cerca del engaste.',
        },
        {
          t: 'p',
          text: 'Pedimos las dimensiones de sus viales desde el principio en lugar de suponer un tamaño estándar. Los viales varían entre proveedores, y la etiqueta tiene que ajustarse al que usted realmente usa. La misma variación recorre [nuestro catálogo](/products).',
        },
        { t: 'h3', text: 'Jerarquía de la información' },
        {
          t: 'p',
          text: 'La jerarquía consiste en decidir qué ve un lector primero, segundo y tercero. En una etiqueta de péptidos ese orden no es una decisión de estilo. Decide si alguien puede confirmar en unos segundos qué tiene en la mano.',
        },
        {
          t: 'p',
          text: 'El nombre y el identificador del producto, la concentración, el número de lote, las condiciones de almacenamiento y la declaración de uso en investigación tienen que estar presentes y ser localizables. Los compradores de esta categoría cotejan los números de lote con un certificado de análisis. Si el número de lote cuesta encontrarlo, la etiqueta ha fallado en su trabajo.',
        },
        { t: 'h3', text: 'Legibilidad en tamaños pequeños' },
        {
          t: 'p',
          text: 'Una tipografía que se lee bien en un archivo de diseño puede desaparecer a escala de vial. Fijamos tamaños mínimos, mantenemos alto el contraste y comprobamos cómo se lee la etiqueta a tamaño real en lugar de ampliada.',
        },
        {
          t: 'p',
          text: 'Las etiquetas pequeñas también castigan el desorden. Quitar algo suele ser la solución.',
        },
        {
          t: 'p',
          text: 'Las condiciones de almacenamiento también importan aquí. Los compuestos de investigación suelen permanecer refrigerados o congelados, y una etiqueta que sale de almacenamiento en frío puede llevar condensación o escarcha. Diseñamos teniendo eso en cuenta, manteniendo el texto crítico lejos de las zonas que más se manipulan o se limpian. La elección del material y del adhesivo corresponde a su imprenta, y conviene preguntárselo pronto.',
        },
      ],
    },
    {
      id: 's4',
      title: 'Troquel, sangrado y corte',
      blocks: [
        {
          t: 'p',
          text: 'Estos tres términos deciden si una etiqueta impresa sale limpia. La mayoría de los compradores de etiquetas los conoce por primera vez cuando una imprenta se los pide. Nuestro [glosario de investigación](/glossary) explica estos y los demás términos que se usan en este sitio.',
        },
        { t: 'h3', text: 'Qué es un troquel' },
        {
          t: 'p',
          text: 'Un troquel es el contorno que indica por dónde se cortará la etiqueta. Es una capa aparte dentro del archivo de arte, dibujada con la forma y el tamaño exactos de la etiqueta terminada.',
        },
        {
          t: 'p',
          text: 'Sin él, la imprenta está adivinando la forma. Con él, el corte coincide con el diseño. Incorporamos el troquel en cada archivo de etiqueta que entregamos.',
        },
        {
          t: 'p',
          text: 'Los troqueles también importan cuando una etiqueta no es un rectángulo simple. Las esquinas redondeadas, una pestaña para un sello de seguridad o un envoltorio que se encuentra consigo mismo necesitan que la forma esté dibujada antes de imprimir nada.',
        },
        { t: 'h3', text: 'Por qué existen el sangrado y el corte' },
        {
          t: 'p',
          text: 'El corte nunca es perfecto. Las máquinas se desvían una fracción de milímetro, y esa fracción aparece como una franja blanca a lo largo de un borde.',
        },
        {
          t: 'p',
          text: 'El sangrado es la respuesta. Consiste en extender el arte del fondo más allá de la línea de corte, de modo que una desviación leve siga cortando sobre color y no sobre papel. El corte es la línea donde se supone que cae la cuchilla. Fijamos ambos, y mantenemos el contenido importante lejos del borde para que nada quede cercenado.',
        },
      ],
    },
    {
      id: 's5',
      title: 'Color, códigos de barras y formatos de archivo',
      blocks: [
        { t: 'h3', text: 'CMYK y color' },
        {
          t: 'p',
          text: 'CMYK corresponde a cian, magenta, amarillo y negro, las cuatro tintas que usan la mayoría de las imprentas. Las pantallas construyen el color con luz y las imprentas lo construyen con tinta, así que los dos no coinciden exactamente.',
        },
        {
          t: 'p',
          text: 'Preparamos el arte en CMYK para que lo que usted aprueba se parezca más a lo que sale de la prensa. Los colores de marca se comprueban por cómo se comportan impresos, y le avisaremos cuando un color vaya a desplazarse.',
        },
        { t: 'h3', text: 'Ubicación del código de barras' },
        {
          t: 'p',
          text: 'Un código de barras necesita espacio libre alrededor y contraste suficiente para escanearse. En una etiqueta de vial rara vez sobra una esquina, así que su ubicación se decide junto con todo lo demás y no al final.',
        },
        {
          t: 'p',
          text: 'Integramos los códigos de barras en el arte y mantenemos intacta la zona de silencio. Usted aporta los datos del código de barras o el símbolo en sí.',
        },
        {
          t: 'p',
          text: 'Los códigos QR funcionan igual. Algunas marcas enlazan uno a un [certificado de análisis](/certificates-of-analysis), para que un comprador pueda cotejar la pureza con el lote que tiene en la mano. Si quiere eso, díganos adónde debe apuntar el código y diseñaremos el espacio para él.',
        },
        { t: 'h3', text: 'Qué formatos recibe' },
        {
          t: 'p',
          text: 'AI, EPS y SVG para editar, y un PDF listo para imprenta para producción. Entre ellos, esos cuatro cubren lo que pedirá una imprenta y lo que necesitará un diseñador en el futuro.',
        },
        {
          t: 'p',
          text: 'Si su imprenta quiere algo concreto, díganoslo durante el proyecto y lo prepararemos en la medida de lo posible. Preguntárselo pronto siempre sale más barato que preguntárselo tarde.',
        },
      ],
    },
    {
      id: 's6',
      title: 'Arte de cajas y maquetas',
      blocks: [
        {
          t: 'p',
          text: 'Cuando su producto se envía en una caja, la caja es parte de la marca. El diseño de empaque de péptidos y el diseño de etiquetas suelen tratarse como trabajos separados, y así es como un producto acaba pareciendo montado con piezas sueltas. Diseñamos el arte de estuches y de cajas de envío dentro del mismo sistema que la etiqueta, para que los dos se lean como un solo producto.',
        },
        {
          t: 'p',
          text: 'Ese trabajo cubre la maquetación, el contenido de cada panel, la colocación del logotipo y la dirección de acabado. Igual que con las etiquetas, usted recibe archivos editables y un PDF listo para imprenta, además de una maqueta para que pueda verlo montado antes de que se produzca nada.',
        },
        {
          t: 'p',
          text: 'El contenido de los paneles conviene planificarlo en lugar de rellenarlo. Un estuche tiene más espacio que un vial. Es donde las indicaciones de almacenamiento, las notas de manipulación y la declaración de uso en investigación pueden exponerse como corresponde. El arte de la caja de envío suele ser más sobrio, ya que su trabajo es viajar sin anunciar lo que lleva dentro.',
        },
        {
          t: 'p',
          text: 'Nosotros diseñamos el arte. Los estuches y las cajas de envío físicos los produce el proveedor que usted elija.',
        },
      ],
    },
    {
      id: 's7',
      title: 'Cómo se desarrolla el trabajo',
      blocks: [
        { t: 'h3', text: 'Qué nos envía usted' },
        {
          t: 'p',
          text: 'Un briefing breve pone en marcha un proyecto. Su lista de SKU, las dimensiones de sus viales, cualquier material de marca que ya tenga y la información que debe llevar la etiqueta de cada producto.',
        },
        {
          t: 'p',
          text: 'Si ya tiene imprenta, su especificación ayuda. Si no la tiene, diseñamos conforme a la práctica estándar de impresión y usted puede llevar los archivos a cualquier imprenta más adelante.',
        },
        { t: 'h3', text: 'Qué le enviamos nosotros' },
        {
          t: 'p',
          text: 'Primero una dirección de diseño para la línea, luego el arte para su revisión, y después el conjunto final de archivos cuando usted esté conforme. El diseño de etiquetas de péptidos funciona como un proyecto y no como una suscripción, y el alcance se acuerda por escrito antes de empezar.',
        },
        {
          t: 'p',
          text: 'La revisión se hace sobre arte real a tamaño real, no sobre un panel de conceptos. Usted ve la etiqueta tal como se imprimirá, incluidos el troquel y el sangrado. Así no hay sorpresas cuando los archivos llegan a una imprenta.',
        },
        {
          t: 'p',
          text: 'Las rondas de revisión y los plazos se fijan en ese alcance. No publicamos una cifra estándar para ninguno de los dos, porque aquí el tamaño de los proyectos varía más de lo que un número daría a entender.',
        },
      ],
    },
    {
      id: 's8',
      title: 'Preparar los archivos para su imprenta',
      cta: 'Pregúntenos qué implicaría su proyecto',
      blocks: [
        {
          t: 'p',
          text: 'Un archivo listo para imprenta es uno que una imprenta puede ejecutar sin devolverlo. Llegar hasta ahí es la mayor parte del trabajo técnico.',
        },
        { t: 'h3', text: 'Qué confirma su imprenta' },
        {
          t: 'p',
          text: 'Su imprenta es la autoridad sobre sus propias máquinas. Antes de producir, normalmente confirmará el material, el acabado, el tratamiento del color y cómo se corta la etiqueta.',
        },
        {
          t: 'p',
          text: 'Preparamos los archivos conforme a la práctica estándar de impresión e incluimos el troquel, el sangrado y el corte que buscarán. Si quieren un cambio, envíenoslo y ajustaremos los archivos.',
        },
        { t: 'h3', text: 'Por qué difieren las especificaciones' },
        {
          t: 'p',
          text: 'Dos imprentas pueden pedir cosas distintas. Las prensas difieren, los materiales difieren, y un soporte de etiqueta que sirve para un vial refrigerado puede no servir para un estuche seco.',
        },
        {
          t: 'p',
          text: 'Así que no afirmamos que un archivo funcione en todas partes. Afirmamos que los archivos están bien construidos y que son suyos. Que sean suyos es lo que le permite moverse entre imprentas.',
        },
      ],
    },
    {
      id: 's9',
      title: 'Diseñar no es imprimir',
      blocks: [
        {
          t: 'p',
          text: 'Diseñamos etiquetas de péptidos y suministramos archivos de arte listos para imprenta. No imprimimos etiquetas, no las fabricamos y no gestionamos la impresión en su nombre.',
        },
        {
          t: 'p',
          text: 'No hay ninguna imprenta asociada detrás de este servicio. Usted elige su propia imprenta y mantiene esa relación de forma directa, lo que además significa que controla el coste, los materiales y los plazos.',
        },
        {
          t: 'p',
          text: 'Lo que le damos es un conjunto de archivos construido para entregarse sin fricción.',
        },
        {
          t: 'p',
          text: 'Esto también mantiene separadas las dos decisiones. La calidad del diseño y la calidad de impresión se juzgan por cosas distintas, y agruparlas dificulta cambiar cualquiera de las dos después.',
        },
      ],
    },
    {
      id: 's10',
      title: 'Mantener coherente una línea de producto',
      blocks: [
        { t: 'h3', text: 'Reglas de maquetación compartidas' },
        {
          t: 'p',
          text: 'Una línea de diez compuestos debería parecer una línea, no diez experimentos separados. Construimos un solo sistema de maquetación y lo aplicamos a cada SKU.',
        },
        {
          t: 'p',
          text: 'Eso significa la misma retícula, los mismos tamaños de tipografía y la misma posición para el número de lote y la declaración de uso en investigación. Un compuesto nuevo el año que viene encaja en el mismo marco.',
        },
        { t: 'h3', text: 'Distinguir unos SKU de otros' },
        {
          t: 'p',
          text: 'La coherencia puede llevarse demasiado lejos. Si todos los viales se ven idénticos, alguien cogerá el equivocado.',
        },
        {
          t: 'p',
          text: 'Así que incorporamos una diferencia fácil de leer de un vistazo, normalmente un código de color o un identificador de compuesto claro. La concentración y la cantidad aparecen como campos que usted aporta, dispuestos para que se lean con claridad. No asesoramos sobre cuáles deben ser esos valores.',
        },
      ],
    },
    {
      id: 's11',
      title: 'El texto de uso exclusivo en investigación y sus límites',
      blocks: [
        { t: 'h3', text: 'Qué puede hacer el diseño' },
        {
          t: 'p',
          text: 'El diseño de etiquetas de péptidos de investigación tiene una restricción que el diseño de etiquetas general no tiene. El texto tiene que mantenerse dentro del marco de uso en investigación, en cada SKU, siempre.',
        },
        {
          t: 'p',
          text: 'El diseño puede presentar ese texto con claridad y colocarlo donde un lector lo vea. Puede organizar la información obligatoria para que nada quede enterrado, y puede mantener el producto con el aspecto de lo que es.',
        },
        {
          t: 'p',
          text: 'Mantenemos el marco de uso en investigación coherente en toda una línea de producto, incluidos los estuches, donde a menudo se olvida.',
        },
        { t: 'h3', text: 'Qué no puede hacer el diseño' },
        {
          t: 'p',
          text: 'Una etiqueta bien diseñada no hace que un producto cumpla la normativa. El diseño no es una revisión regulatoria, y nosotros no ofrecemos ninguna.',
        },
        {
          t: 'p',
          text: 'No somos abogados y esto no es asesoramiento jurídico. Usted es responsable de la exactitud de la información de producto que aporta y de cumplir las normas que se aplican a su negocio. Si no tiene claro dónde se sitúan sus productos, hable con un asesor cualificado antes de imprimir nada.',
        },
      ],
    },
    {
      id: 's12',
      title: 'Para quién es esto',
      blocks: [
        {
          t: 'p',
          text: 'Hacemos diseño de etiquetas para empresas de péptidos que operan bajo [términos de uso exclusivo en investigación](/compliance) en Estados Unidos. Las cuentas mayoristas, las marcas independientes, los operadores de catálogo y las líneas de producto nuevas son todos elegibles. No necesita tener una cuenta con nosotros, y diseñamos para marcas que no fabricamos. Si una línea nueva necesita más que el arte, el [soporte de lanzamiento](/services/launch-support) cubre el resto.',
        },
        {
          t: 'p',
          text: 'No es para productos vendidos para consumo humano, y no es para quien quiera una etiqueta que insinúe un uso terapéutico. Rechazaremos ese trabajo.',
        },
        {
          t: 'p',
          text: 'También rechazamos proyectos en los que el diseño no es el problema. Si la información de su producto no está asentada, o no ha decidido qué es realmente cada SKU, el arte no lo va a arreglar. Se lo diremos en lugar de aceptar el encargo.',
        },
      ],
    },
    {
      id: 's13',
      title: 'Cuánto cuesta un proyecto',
      blocks: [
        {
          t: 'p',
          text: 'Ponemos precio a cada proyecto después de entender su alcance, así que no hay ninguna cifra en esta página.',
        },
        { t: 'h3', text: 'De qué depende el precio' },
        {
          t: 'p',
          text: 'El número de SKU es el factor principal. Diseñar una etiqueta y diseñar una línea de veinte son trabajos distintos. El segundo sale más barato por etiqueta, porque el sistema de maquetación se comparte.',
        },
        {
          t: 'p',
          text: 'Después está si ya existe material de marca, y si se incluye el arte de cajas y estuches. Necesitar una identidad visual completa cuesta más que trabajar dentro de una que ya tiene.',
        },
        { t: 'h3', text: 'Qué enviar para un presupuesto' },
        {
          t: 'p',
          text: 'Su lista de SKU, las dimensiones de sus viales y una línea sobre si tiene material de marca existente. Con eso nos basta para responderle con el alcance y un precio.',
        },
        {
          t: 'p',
          text: 'Tendrá ambos antes de comprometerse a nada, por escrito, con el alcance detallado punto por punto.',
        },
      ],
    },
  ],
  faq: {
    eyebrow: 'Preguntas Frecuentes',
    title: 'Preguntas que hacen los compradores',
    items: [
      {
        q: 'Qué es el diseño de etiquetas de péptidos',
        a: 'Es el diseño del arte que va en un producto de péptidos de investigación, más los archivos de producción que una imprenta necesita para fabricarlo. Eso abarca etiquetas de viales, arte de cajas y estuches, y los elementos de marca que mantienen unida una línea de producto. El entregable es un conjunto de archivos y no una etiqueta física. Usted lleva esos archivos a una imprenta cuando esté listo.',
      },
      {
        q: 'Imprimen etiquetas físicas de péptidos',
        a: 'No. Diseñamos etiquetas y suministramos archivos de arte listos para imprenta. La impresión, los materiales y la producción física los gestiona usted con su propia imprenta, y no tenemos ninguna imprenta asociada de fondo. Usted conserva esa relación, lo que significa que controla el coste, los materiales y los plazos de forma directa.',
      },
      {
        q: 'Qué archivos recibo, y son editables',
        a: 'Recibe archivos fuente editables en AI, EPS y SVG, más un PDF listo para imprenta de cada etiqueta. Los archivos editables son arte vectorial, construido con formas en lugar de píxeles, así que se escalan limpiamente y pueden cambiarse después. Son suyos para quedárselos. Si cambia de imprenta o añade un producto el año que viene, no empieza de cero y no nos está pidiendo los archivos.',
      },
      {
        q: 'Qué es un troquel, y por qué lo necesita una etiqueta de vial de péptidos',
        a: 'Un troquel es el contorno que indica exactamente por dónde se corta la etiqueta, dibujado como una capa propia dentro del arte. Sin él, la imprenta está resolviendo la forma por su cuenta, que es de donde salen las esquinas raras y los cortes descentrados. Con él, el corte coincide con lo que usted aprobó. Cada archivo de etiqueta que entregamos incluye uno.',
      },
      {
        q: 'Cómo afectan el sangrado y el corte al arte listo para imprenta',
        a: 'El corte es donde se supone que cae la cuchilla. El sangrado es el arte de fondo extendido más allá de esa línea. Una desviación leve al cortar pasa entonces por el color, en lugar de dejar un borde blanco. Las cortadoras siempre se desvían un poco, así que el arte sin sangrado tiende a volver con franjas pálidas a lo largo de un lado. Fijamos ambos y mantenemos el contenido importante lejos del borde.',
      },
      {
        q: 'Qué es CMYK, y debería estar el arte de etiqueta en CMYK',
        a: 'CMYK son las cuatro tintas de impresión: cian, magenta, amarillo y negro. Las pantallas hacen el color con luz y las prensas lo hacen con tinta, así que un color que brilla en un monitor puede imprimirse más apagado. Preparar el arte en CMYK hace que lo que usted aprueba se parezca más a lo que sale de la prensa. Trabajamos en CMYK y señalamos cualquier color de marca que probablemente se desplace.',
      },
      {
        q: 'Puede incluirse un código de barras en el arte de una etiqueta de péptidos',
        a: 'Sí. Un código de barras necesita espacio libre alrededor y buen contraste para escanearse de forma fiable. En una etiqueta de vial pequeña eso hay que planificarlo, en lugar de encajarlo al final. Lo situamos como parte de la maquetación y mantenemos intacto ese espacio libre. Usted aporta los datos del código de barras o el símbolo, y nosotros lo integramos.',
      },
      {
        q: 'Qué debo enviar antes de que empiece el diseño',
        a: 'Su lista de SKU, las dimensiones de sus viales, cualquier material de marca que ya tenga y la información que debe llevar cada etiqueta. Si ya tiene imprenta, su especificación también resulta útil. Nada de eso tiene que estar ordenado. Una lista aproximada basta para empezar a hablar del alcance. Si todavía está decidiendo qué incluirá la línea de producto, díganoslo, y definiremos el diseño en torno a lo que esté asentado.',
      },
      {
        q: 'Pueden varios SKU de péptidos compartir un diseño coherente',
        a: 'Sí, y suele salir más barato que diseñar cada uno por separado. Construimos un solo sistema de maquetación y luego lo aplicamos a toda la línea, de modo que la retícula, la tipografía y las posiciones de los campos se mantienen iguales. También incorporamos una forma clara de distinguir los compuestos, para que nadie coja el vial equivocado. Los productos posteriores encajan en el mismo marco.',
      },
      {
        q: 'Cuántas revisiones se incluyen, y cuánto tarda el diseño',
        a: 'Ambas cosas se acuerdan en el alcance del proyecto antes de empezar, y no publicamos una cifra estándar para ninguna. Los tamaños de proyecto varían demasiado para que un solo número sea honesto, y una etiqueta sola es un trabajo distinto de una línea de veinte. Tendrá las rondas de revisión y el calendario por escrito como parte del alcance. Nada empieza hasta que usted haya aceptado ambos.',
      },
      {
        q: 'Cuánto cuesta el diseño de etiquetas de péptidos',
        a: 'Presupuestamos por proyecto después de entender el alcance, así que no hay ningún precio en esta página. El coste depende sobre todo de cuántos SKU tenga, de si ya existe material de marca y de si se incluye el arte de cajas. Los anuncios de los marketplaces promocionan precios de partida bajos, aunque rara vez incluyen archivos editables ni preparación para imprenta. Envíenos su lista de SKU y los datos de sus viales y le responderemos con el alcance y un precio.',
      },
      {
        q: 'Puedo usar los archivos con mi propia imprenta',
        a: 'Sí, y ese es el sentido de entregarlos así. Los archivos están construidos conforme a la práctica estándar de impresión e incluyen el troquel, el sangrado y el corte que una imprenta busca. Su imprenta sigue siendo la autoridad sobre sus propias prensas y materiales, así que todavía puede pedir un cambio. Envíenos lo que quieran y ajustaremos el arte.',
      },
      {
        q: 'Garantiza el diseño profesional de etiquetas de uso en investigación el cumplimiento normativo',
        a: 'No, y quien le diga lo contrario le está vendiendo algo. El diseño puede presentar con claridad el texto de uso en investigación y organizar la información obligatoria para que sea fácil de encontrar. No puede hacer que un producto cumpla la normativa, y no sustituye a una revisión jurídica o regulatoria. Usted es responsable de la exactitud de la información que aporta. Las preguntas sobre qué requieren sus productos corresponden a un asesor cualificado.',
      },
    ],
  },
  closing: {
    lead: 'Servicios relacionados y siguiente paso',
    blocks: [
      {
        text: 'Los [péptidos de investigación de marca blanca](/services/private-label) cubren la fabricación y el envasado bajo su marca, y el arte de etiqueta forma parte de ese proceso. El [desarrollo web para péptidos](/services/website-development) cubre la parte digital. Todos nuestros servicios están listados en [la página de servicios](/services).',
      },
      {
        text: 'Si quiere etiquetas diseñadas, envíenos su lista de SKU y las dimensiones de sus viales, con una línea sobre su marca. Le responderemos con el alcance y un precio.',
      },
    ],
  },
  schema: {
    serviceName: 'Diseño de Etiquetas de Péptidos y Arte Listo para Imprenta',
    serviceType: 'Diseño de etiquetas de péptidos y arte listo para imprenta',
    serviceDescription:
      'Diseño de etiquetas de viales, arte de cajas y estuches, logotipo e identidad visual, y guías de marca para productos de péptidos de uso exclusivo en investigación, entregados como archivos vectoriales editables y PDF listos para imprenta. La impresión física no está incluida.',
  },
  diagrams: {
    s3: {
      src: '/images/label-design/es/peptide-label-information-hierarchy.svg',
      alt: 'Jerarquía de la información en una etiqueta de vial de péptidos',
    },
    s4a: {
      src: '/images/label-design/es/peptide-vial-label-bleed-trim-diagram.svg',
      alt: 'Diagrama de una etiqueta de vial de péptidos que muestra la línea de corte, el área de sangrado y el margen seguro',
    },
    s4b: {
      src: '/images/label-design/es/peptide-label-dieline-example.svg',
      alt: 'Ejemplo de troquel para una etiqueta de vial de péptidos',
    },
    s5: {
      src: '/images/label-design/es/label-artwork-file-formats.svg',
      alt: 'Tabla de formatos de archivo de arte de etiqueta y sus usos',
    },
  },
  og: {
    bleed: ['Sangrado', 'El arte se extiende más allá del corte'],
    trim: ['Corte', 'Donde se supone que cae la cuchilla'],
    safe: ['Margen seguro', 'El contenido importante queda dentro'],
  },
};

export const CONTENT: Record<'en' | 'es', PageCopy> = { en: EN, es: ES };

export function pickLocale(locale?: string): 'en' | 'es' {
  return locale === 'es' ? 'es' : 'en';
}
