// The written content of a product page: description, specification passport values, dossier and FAQ.
// The public product page and the customer dashboard both read it here, so the two always say the same thing.
// Server side only: the per-product content file is large and must not reach the browser.
import products from '@/data/products.json';
import { getProductContent } from '@/data/productContent';
import messages from '../../messages/en.json';

export type ProductRecord = (typeof products)[number];
/** The "ProductDetail" messages of one language. */
export type ProductText = ((key: string) => string) & { has: (key: string) => boolean };

export const productRecord = (slug: string): ProductRecord | undefined => products.find((p) => p.slug === slug);

const lookup = (key: string): unknown => key.split('.').reduce<unknown>((at, part) => (at as Record<string, unknown> | undefined)?.[part], messages.ProductDetail);
/** English text for callers outside the public site's translation setup (the dashboard is English only). */
export const englishProductText: ProductText = Object.assign((key: string) => String(lookup(key) ?? ''), { has: (key: string) => typeof lookup(key) === 'string' });

export function productInfo(product: ProductRecord, isEs: boolean, t: ProductText) {
  // Pre-dissolved metered-spray SKUs. Scoped to slugs that have been content-reviewed —
  // the older `*-spray` entries still fall through to the lyophilized template copy.
  const SPRAY_SLUGS = ['5-amino-1mq-spray', 'tirzepatide-spray', 'semaglutide-spray',
    'retatrutide-spray', 'thymosin-alpha-1-spray', 'tesamorelin-spray', 'tesamorelin-ipamorelin-spray', 'tb-500-spray', 'snap-8-spray', 'sermorelin-spray', 'ss-31-spray', 'mots-c-spray', 'melanotan-1-spray', 'll-37-spray', 'lipo-c-spray', 'l-carnitine-spray', 'klow-spray', 'kisspeptin-spray', 'ipamorelin-spray', 'igf-1-lr3-spray', 'hcg-spray', 'h-frag-spray', 'glutathione-spray', 'glow-spray', 'ghrp-6-spray', 'ghrp-2-spray', 'dihexa-spray', 'cjc-1295-ipamorelin-spray', 'cjc-1295-dac-spray', 'cjc-1295-no-dac-spray', 'cagrilintide-spray', 'bpc-157-tb-500-spray', 'ara-290-spray', 'aod9604-spray', 'ahk-cu-spray'];
  const isSpray = SPRAY_SLUGS.includes(product.slug);
  // Non-chemical SKU: a DNA sample collection kit, not a synthesized compound.
  const isDnaKit = product.slug === 'pathway-genetic-optimization-test';
  const isLiquid = product.slug === 'bac-water' || product.slug === 'lipo-c' || isSpray;

  // Bespoke, compound-specific FAQs + dossier for SKUs that have them (see productContent.ts).
  // Everything else keeps the templated copy generated further down.
  const customContent = getProductContent(product.slug, isEs);

  let physicalForm = t('physicalForms.lyophilized');
  let recommendedStorage = t('storageValues.standard');

  if (product.slug === 'bac-water') {
    physicalForm = t('physicalForms.solvent');
    recommendedStorage = t('storageValues.bacWater');
  } else if (product.slug === 'lipo-c') {
    physicalForm = t('physicalForms.solution');
    recommendedStorage = t('storageValues.liquid');
  } else if (isSpray) {
    physicalForm = t('physicalForms.spray');
    recommendedStorage = t('storageValues.spray');
  } else if (isDnaKit) {
    physicalForm = t('physicalForms.dnaKit');
    recommendedStorage = t('storageValues.dnaKit');
  }

  const dnaKitExtension = isEs
    ? ` PATHWAY es una herramienta de bienestar y educación, no un diagnóstico, y no está destinada a diagnosticar, tratar, curar ni prevenir enfermedad alguna. El análisis lo realiza TruLab Dx, un laboratorio asociado con certificación CLIA; la certificación CLIA es un programa de los CMS que regula las operaciones de laboratorio y no evalúa si las afirmaciones de salud de una prueba son clínicamente válidas.`
    : ` PATHWAY is a wellness and education tool, not a diagnostic, and it is not intended to diagnose, treat, cure, or prevent any disease. Analysis is performed by TruLab Dx, a CLIA-certified partner laboratory; CLIA certification is a CMS program regulating laboratory operations and does not evaluate whether a test's health claims are clinically valid.`;

  const descExtension = isEs 
    ? ` Este compuesto ${isLiquid ? 'líquido' : (isSpray ? 'líquido' : 'liofilizado')} se sintetiza y purifica con el único propósito de investigación científica. Este material se proporciona estrictamente para fines de investigación de laboratorio e investigación in-vitro en entornos académicos y de desarrollo controlados. No está diseñado, aprobado ni destinado bajo ninguna circunstancia para el consumo humano, uso clínico, diagnóstico médico o administración terapéutica directa.`
    : ` This ${isLiquid ? 'liquid' : (isSpray ? 'liquid' : 'lyophilized')} compound is synthesized and purified for the sole purpose of scientific investigation. This material is supplied strictly for laboratory research purposes and in-vitro scientific testing in controlled developmental or academic settings. It is not designed, approved, or intended under any circumstances for human consumption, clinical application, medical diagnostics, or direct therapeutic administration.`;

  const originalDesc = t.has(`descriptions.${product.slug}`) 
    ? t(`descriptions.${product.slug}`) 
    : product.description;
    
  const enrichedDescription = `${originalDesc}${isDnaKit ? dnaKitExtension : descExtension}`;

  // Dynamic FAQ values for physical form and storage to optimize for SEO/AEO/GEO/search engines
  const formQ_En = product.slug === 'bac-water'
    ? `What is the physical form of wholesale Bacteriostatic Water?`
    : (product.slug === 'lipo-c'
      ? `What is the physical form of wholesale Lipo-C?`
      : `What is the physical form of wholesale ${product.name}?`);

  const formA_En = product.slug === 'bac-water'
    ? `Bacteriostatic Water is supplied as a sterile, clear, colorless liquid solvent containing 0.9% benzyl alcohol, which serves as a preservative to prevent bacterial growth. It is shipped in premium glass vials, ready for research use in reconstituting lyophilized compounds.`
    : (product.slug === 'lipo-c'
      ? `Lipo-C is supplied as a sterile liquid solution. It contains a specialized compounded mixture of lipotropic agents (Methionine, Inositol, Choline) and other essential compounds pre-dissolved in a sterile liquid carrier, optimized for in-vitro research testing.`
      : `${product.name} is supplied in the form of a lyophilized (freeze-dried) solid powder or cake in vacuum-sealed glass vials. This solid state is designed to protect the molecular stability of the peptide during transit and storage. It must be reconstituted with a sterile solvent prior to starting in-vitro laboratory assays.`);

  const storageQ_En = `What are the recommended storage temperatures and stability limits for ${product.name}?`;

  const storageA_En = product.slug === 'bac-water'
    ? `Bacteriostatic Water should be stored at controlled room temperature between 15°C and 30°C (59°F to 86°F). Do not freeze, as freezing compromises the vial's integrity and degrades the benzyl alcohol preservative. Keep in a dry place protected from light. Once opened/punctured, the vial remains stable for up to 28 days before it must be discarded.`
    : (product.slug === 'lipo-c'
      ? `Lipo-C liquid solution must be stored refrigerated between 2°C and 8°C (36°F to 46°F). Do not freeze, as sub-zero temperatures can cause active lipotropic ingredients to precipitate out of the liquid solution. Keep the vial upright, away from direct heat and light.`
      : `Lyophilized (Dry Powder) ${product.name} must be stored at -20°C for long-term preservation (up to 36 months) or refrigerated at 2°C to 8°C for short-term active study (up to 24 months). Protect from direct light. Important: Prior to opening, allow the dry vial to reach room temperature to prevent condensation and moisture absorption. Once reconstituted into liquid form, the solution must be refrigerated at 2°C to 8°C and analyzed or used within 8 to 30 days. Do not freeze the reconstituted liquid solution, as repeated freeze-thaw cycles cause rapid chemical degradation.`);

  const formQ_Es = product.slug === 'bac-water'
    ? `¿Cuál es la forma física del agua bacteriostática al por mayor?`
    : (product.slug === 'lipo-c'
      ? `¿Cuál es la forma física de Lipo-C al por mayor?`
      : `¿Cuál es la forma física de ${product.name} al por mayor?`);

  const formA_Es = product.slug === 'bac-water'
    ? `El agua bacteriostática se suministra como un solvente líquido estéril, claro e incoloro que contiene alcohol bencílico al 0.9%, el cual actúa como conservante para prevenir el crecimiento bacteriano. Se envía en viales de vidrio de alta calidad, listo para su uso en la reconstitución de compuestos liofilizados.`
    : (product.slug === 'lipo-c'
      ? `Lipo-C se suministra como una solución líquida estéril. Contiene una mezcla compuesta especializada de agentes lipotrópicos (metionina, inositol, colina) y otros compuestos esenciales predisueltos en un vehículo líquido estéril, optimizado para pruebas de investigación in vitro.`
      : `${product.name} se suministra en forma de polvo sólido liofilizado (secado por congelación) en viales de vidrio sellados al vacío. Este estado sólido está diseñado para proteger la estabilidad molecular del péptido durante el tránsito y almacenamiento. Debe reconstituirse con un solvente estéril antes de iniciar los ensayos de laboratorio in-vitro.`);

  const storageQ_Es = `¿Cuáles son las temperaturas de almacenamiento recomendadas y los límites de estabilidad para ${product.name}?`;

  const storageA_Es = product.slug === 'bac-water'
    ? `El agua bacteriostática debe almacenarse a temperatura ambiente controlada entre 15°C y 30°C (59°F a 86°F). No congelar, ya que la congelación compromete la integridad del vial y degrada el conservante de alcohol bencílico. Manténgase en un lugar seco y protegido de la luz. Una vez abierto o perforado, el vial permanece estable por hasta 28 días antes de que deba desecharse.`
    : (product.slug === 'lipo-c'
      ? `La solución líquida Lipo-C debe almacenarse refrigerada entre 2°C y 8°C (36°F a 46°F). No congelar, ya que las temperaturas bajo cero pueden hacer que los ingredientes lipotrópicos activos se precipiten fuera de la solución líquida. Mantenga el vial en posición vertical, lejos de la luz directa y del calor.`
      : `El ${product.name} liofilizado (polvo seco) debe almacenarse a -20°C para conservación a largo plazo (hasta 36 meses) o refrigerado a 2°C a 8°C para estudios activos a corto plazo (hasta 24 meses). Proteger de la luz directa. Importante: Antes de abrir, permita que el vial seco alcance la temperatura ambiente para evitar la condensación y la absorción de humedad. Una vez reconstituido en forma líquida, la solución debe refrigerarse a 2°C a 8°C y analizarse o usarse dentro de 8 a 30 días. No congele la solución líquida reconstituida, ya que los ciclos repetidos de congelación y descongelación causan una degradación química rápida.`);

  const templateFaqs = isEs ? [
    {
      q: `¿Cuál es el estándar de pureza de ${product.name} al por mayor?`,
      a: `Todos los lotes de ${product.name} se verifican rigurosamente mediante HPLC (cromatografía líquida de alta resolución) y espectrometría de masas para garantizar un nivel de pureza superior al ≥99.0%. Cada envío de distribución incluye informes analíticos específicos del lote para respaldar sus protocolos de investigación de laboratorio.`
    },
    {
      q: `¿Está destinado ${product.name} para uso terapéutico o consumo humano?`,
      a: `Absolutamente no. Todos los compuestos, incluyendo ${product.name}, se suministran estrictamente para fines de investigación de laboratorio y pruebas científicas in-vitro. Bajo ninguna circunstancia este material debe ser utilizado para el consumo humano, diagnóstico médico o intervención terapéutica directa.`
    },
    {
      q: `¿Cuál es la cantidad mínima de pedido (MOQ) para ${product.name} al por mayor?`,
      a: `La cantidad mínima de pedido para ${product.name} al por mayor es de 10 viales (lo que equivale a 1 kit estándar). Nos especializamos en la adquisición y suministro comercial a granel para instituciones de investigación, laboratorios y marcas de distribución, por lo que no realizamos ventas de viales individuales.`
    },
    {
      q: formQ_Es,
      a: formA_Es
    },
    {
      q: storageQ_Es,
      a: storageA_Es
    },
    {
      q: `¿Puedo solicitar concentraciones personalizadas o tamaños de vial para ${product.name}?`,
      a: `Sí. Los socios comerciales calificados que requieran especificaciones de investigación particulares pueden coordinar tamaños de viales personalizados, variaciones de concentración o formulaciones liofilizadas a medida. Póngase en contacto con nuestro equipo de ventas a granel para definir sus requisitos.`
    },
    {
      q: `¿Cómo se envía ${product.name} al por mayor?`,
      a: `Todos los pedidos se sellan al vacío en envases de alta resistencia térmica para preservar la integridad molecular de los péptidos. Los pedidos se envían desde nuestra instalación en EE. UU. mediante mensajería express con seguimiento a los 50 estados. Se proporciona seguimiento para cada envío.`
    },
    {
      q: `¿Puedo ver el informe de HPLC para el lote actual de ${product.name} antes de realizar un pedido?`,
      a: `Sí. Los directores de laboratorio y socios comerciales acreditados pueden solicitar el informe de HPLC y espectrometría de masas del lote de producción actual haciendo clic en el botón 'Solicitar COA' en esta página antes de confirmar su pedido.`
    },
    {
      q: `¿Proporciona 99 Purity pautas de reconstitución o instrucciones de dosificación para ${product.name}?`,
      a: `Como proveedor industrial de materias primas puras, no proporcionamos instrucciones de reconstitución, pautas de dilución o pautas de dosificación. Todos nuestros productos se suministran estrictamente para fines de investigación científica y deben ser manejados por investigadores y profesionales capacitados.`
    }
  ] : [
    {
      q: `What is the purity standard of 99 Purity's wholesale ${product.name}?`,
      a: `All batches of ${product.name} are rigorously verified via HPLC (High-Performance Liquid Chromatography) and Mass Spectrometry to guarantee a purity level exceeding ≥99.0%. Each wholesale shipment is accompanied by batch-specific analytical reports to support your laboratory research protocols.`
    },
    {
      q: `Is ${product.name} intended for therapeutic use or human consumption?`,
      a: `Absolutely not. All products, including ${product.name}, are supplied strictly for laboratory research purposes and in-vitro scientific testing. Under no circumstances is this material to be utilized for human consumption, diagnostic procedures, or therapeutic intervention.`
    },
    {
      q: `What is the minimum order quantity (MOQ) for wholesale ${product.name}?`,
      a: `The minimum order quantity for wholesale ${product.name} is 10 vials (which constitutes 1 standard kit). We specialize in commercial bulk supply for research institutions, laboratories, and distribution brands, and do not fulfill retail or single-vial inquiries.`
    },
    {
      q: formQ_En,
      a: formA_En
    },
    {
      q: storageQ_En,
      a: storageA_En
    },
    {
      q: `Can I request custom spec concentrations or vial sizes for wholesale ${product.name}?`,
      a: `Yes. Qualified procurement partners requiring specific experimental profiles can request custom concentration sizes, alternative vial counts, or custom lyophilized compound blending. Please contact our corporate sales desk to define your parameters.`
    },
    {
      q: `How is wholesale ${product.name} shipped?`,
      a: `We ship all bulk orders in high-grade, vacuum-sealed packaging with temperature stability buffers to preserve molecular integrity. Orders ship from our U.S. facility via tracked express courier to all 50 states. Tracking is provided for every shipment.`
    },
    {
      q: `Can I view the HPLC report for the current batch of ${product.name} before placing an order?`,
      a: `Yes. Qualified laboratory directors and commercial buyers can request the HPLC and Mass Spectrometry report for the current manufacturing batch by clicking the 'Request COA' button on this page prior to order confirmation.`
    },
    {
      q: `Does 99 Purity provide reconstitution instructions or laboratory dilution guidelines for ${product.name}?`,
      a: `As an industrial raw chemical manufacturer, we do not provide reconstitution guides, dilution instructions, or scientific experimental assistance. All materials are supplied strictly for research purposes and must be handled by certified professionals.`
    }
  ];

  const faqs = customContent?.faqs ?? templateFaqs;

  const applicationProfile = customContent
      ? customContent.dossier.applicationProfile
      : isEs
      ? `Como reactivo de referencia química de primer nivel, ${product.name} sirve como una sonda molecular de alta fidelidad indispensable para el cribado experimental, los ensayos celulares de alta resolución y el análisis estructural in-vitro. En los campos de la síntesis avanzada de péptidos y el desarrollo biotecnológico, los investigadores de laboratorio utilizan ${product.name} para examinar detalladamente la afinidad de unión a receptores, el acoplamiento celular y las cascadas metabólicas secundarias.`
      : `As a premier chemical reference reagent, ${product.name} serves as an indispensable, high-fidelity molecular probe for experimental screening, high-resolution cellular assays, and in-vitro structural analysis. In the fields of advanced peptide synthesis and biotechnological development, laboratory researchers utilize ${product.name} to closely examine receptor binding affinity, cell signaling pathways, and secondary metabolic cascades.`;
  const qualityAssurance = customContent
      ? customContent.dossier.qualityAssurance
      : isEs
      ? `Nuestros protocolos de síntesis se ejecutan bajo los estándares industriales más estrictos para garantizar un producto libre de sales residuales o subproductos sintéticos. Con una pureza confirmada que supera el 99.0%, ${product.name} mitiga el riesgo de variables no deseadas en sus ensayos científicos, ofreciendo reproducibilidad de datos de referencia clínicos y de laboratorio.`
      : `Our synthesis protocols are executed under the most stringent industrial standards to guarantee a product free of residual salts or synthetic byproducts. With a confirmed purity exceeding 99.0%, ${product.name} mitigates the risk of trace variables in your scientific assays, delivering pristine data reproducibility for peer-reviewed clinical and laboratory reference literature.`;
  const qualityLoop = isSpray
      ? (isEs
        ? `Cada lote de ${product.name} se somete a un proceso de verificación cromatográfica de doble pasada. Confirmamos la pureza por HPLC de fase reversa y la identidad por la masa exacta del catión mediante Espectrometría de Masas (LC-MS), junto con la verificación de la concentración de la solución dosificada. Las unidades terminadas se filtran en estéril, se purgan con nitrógeno y se envasan en vidrio ámbar para garantizar la estabilidad molecular a largo plazo.`
        : `Every lot of ${product.name} undergoes a double-pass chromatography and verification process. We confirm purity by reverse-phase HPLC and identity by exact cation mass using Liquid Chromatography-Mass Spectrometry (LC-MS), alongside metered-solution concentration verification. Finished units are sterile-filtered, nitrogen-purged, and filled into amber glass for long-term molecular stability.`)
      : isEs
      ? `Cada lote sintético de ${product.name} se somete a un riguroso proceso de control de calidad de dos fases. Confirmamos la masa molecular exacta y la alineación de la secuencia de aminoácidos mediante Cromatografía Líquida de Alta Resolución (HPLC) y Espectrometría de Masas (LC-MS). Las muestras terminadas se purgan con nitrógeno y se sellan herméticamente para garantizar la estabilidad molecular a largo plazo.`
      : `Every synthetic lot of ${product.name} undergoes an exhaustive, double-pass chromatography and verification process. We confirm molecular mass and exact peptide sequence alignment using High-Performance Liquid Chromatography (HPLC) and Liquid Chromatography-Mass Spectrometry (LC-MS). Finished samples are nitrogen-purged and vacuum-sealed for long-term stability.`;

  return { isSpray, physicalForm, recommendedStorage, description: enrichedDescription, faqs, applicationProfile, qualityAssurance, qualityLoop };
}
