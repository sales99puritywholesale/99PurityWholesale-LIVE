import { notFound } from 'next/navigation';
import { ShieldCheck, Mail, Zap, CheckCircle2, FileText, Beaker, ChevronRight, Box, FlaskConical, MapPin, ArrowUpRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import productsData from '@/data/products.json';
import productSpecImagesMap from '@/data/product-spec-images.json';
import { listedProducts } from '@/lib/catalog';
import { productInfo } from '@/lib/product-info';
import locationsData from '@/data/locations.json';
import citiesData from '@/data/cities.json';
import { getTranslations } from 'next-intl/server';
import SpecSelector from '@/components/products/SpecSelector';
import ShareProduct from '@/components/products/ShareProduct';
import ProductFaq from '@/components/products/ProductFaq';
import ProductCard from '@/components/products/ProductCard';
import { PageShell, Eyebrow, PillButton, RevealGroup, SplitHeading, WRAP, SECTION, card, h2 } from '@/components/home/page-kit';
import ProductGallery from '@/components/products/ProductGallery';

// 2 days. Overrides the 1 hour inherited from [locale]/layout.tsx, so the catalog
// gets a longer window than the services and locations routes.
export const revalidate = 172800;

// Unknown slugs are typos or dead links, so 404 at the router instead of rendering.
export const dynamicParams = false;

export function generateStaticParams() {
  return productsData.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata(props: any) {
  const params = props?.params || {};
  const locale = params?.locale || 'en';
  const t = await getTranslations({ locale: params.locale, namespace: 'Meta' });
  const product = productsData.find(p => p.slug === params.slug);
  if (!product) return {};

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com';
  const path = `/products/${params.slug}`;
  const url = params.locale === 'en' ? `${baseUrl}${path}` : `${baseUrl}/${params.locale}${path}`;

  const ogTitle = t('productOgTitle', { name: product.name });
  const ogDesc = t('productOgDesc', { name: product.name });
  const ogUrlImage = `${baseUrl}/api/og?title=${encodeURIComponent(product.name)}&desc=${encodeURIComponent(ogDesc)}&category=Research%20Compound`;

  return {
    metadataBase: new URL(baseUrl),
    title: t('productTitle', { name: product.name }),
    description: t('productDesc', { name: product.name }),
    alternates: {
      canonical: url,
      languages: {
        'en-US': `${baseUrl}${path}`,
        es: `${baseUrl}/es${path}`,
        'x-default': `${baseUrl}${path}`,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: url,
      siteName: '99 Purity Wholesale',
      images: [
        {
          url: ogUrlImage,
          width: 1200,
          height: 630,
          alt: `${product.name} Wholesale Peptides`,
        },
      ],
      locale: params.locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('productTitle', { name: product.name }),
      description: t('productDesc', { name: product.name }),
      images: [ogUrlImage],
    },
  };
}


export default async function ProductPage({ params }: { params: { locale: string, slug: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'ProductDetail' });
  const pt = await getTranslations({ locale: params.locale, namespace: 'ProductsIndex' });
  const tr = await getTranslations({ locale: params.locale, namespace: 'Research' });
  const product = productsData.find(p => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  // Get localized category name from ProductsIndex namespace
  const localizedCategoryName = pt(`categories.${product.category}.name`);

  // Dynamically enrich descriptions and define 8 comprehensive localized FAQs at runtime
  const isEs = params.locale === 'es';
  const { isSpray, physicalForm, recommendedStorage, description: enrichedDescription, faqs, applicationProfile, qualityAssurance, qualityLoop } = productInfo(product, isEs, t);

  // FAQ JSON-LD is emitted by the <FaqSection> below (which renders this same faqs array) — no separate script here.

  // Get product spec images map
  const specImagesMap = productSpecImagesMap[product.slug as keyof typeof productSpecImagesMap] || {};
  const images = Object.values(specImagesMap);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com';

  // No aggregateRating: there is no real review system to source it from — fabricated values
  // would violate Google's structured-data policy on reviews/ratings.
  const productPath = `/products/${params.slug}`;
  const productUrl = params.locale === 'en' ? `${baseUrl}${productPath}` : `${baseUrl}/${params.locale}${productPath}`;
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: enrichedDescription,
    image: images.length ? `${baseUrl}/product-images/${encodeURI(images[0] as string)}` : `${baseUrl}/og-image.png`,
    sku: product.slug,
    brand: {
      '@type': 'Brand',
      name: '99 Purity Wholesale'
    },
    // No price or availability: rates are quoted per account and stock is not tracked
    // per product, so any value here would contradict the page. An Offer carrying only
    // a url is valid schema.org.
    offers: {
      '@type': 'Offer',
      url: productUrl,
    },
  };

  // Home -> Products -> Category -> Product, matching the visible breadcrumb trail.
  const localeBase = params.locale === 'en' ? baseUrl : `${baseUrl}/${params.locale}`;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: isEs ? 'Inicio' : 'Home', item: localeBase },
      { '@type': 'ListItem', position: 2, name: t('breadcrumbs.products'), item: `${localeBase}/products` },
      { '@type': 'ListItem', position: 3, name: localizedCategoryName, item: `${localeBase}/products/${product.category}` },
      { '@type': 'ListItem', position: 4, name: product.name, item: productUrl },
    ],
  };

  // Find related products (same category, different slug, max 3)
  const relatedProducts = listedProducts
    .filter(p => p.category === product.category && p.slug !== product.slug)
    .slice(0, 3);

  // Cross-link to city/state location pages that actually list this compound as a popular product
  const matchedCities = citiesData
    .filter(c => c.popularProducts.some(p => p.toLowerCase() === product.name.toLowerCase()))
    .map(c => ({
      label: c.city,
      href: `/locations/${c.region.toLowerCase().replace(/ /g, '-')}/${c.stateSlug}/${c.slug}`,
    }));
  const matchedStates = locationsData
    .filter(l => l.slug !== 'united-states' && (l.popularProducts || []).some((p: string) => p.toLowerCase() === product.name.toLowerCase()))
    .map(l => ({
      label: l.city,
      href: `/locations/${l.region.toLowerCase().replace(/ /g, '-')}/${l.slug}`,
    }));
  const matchedLocations = [...matchedCities, ...matchedStates].slice(0, 8);

  const whatsappHref = `https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '18433307365').replace(/\D/g, '')}?text=${encodeURIComponent(t('whatsappMsg', { name: product.name }))}`;
  const eyebrowCls = 'font-dm-mono text-[9px] uppercase tracking-[0.16em] text-[#0B0F14]/45';
  const panelH2 = 'mb-6 flex items-center gap-3 border-b border-[#E6EAF1] pb-5 text-[clamp(1.5rem,2.4vw,2.1rem)] font-light leading-tight tracking-[-0.04em]';

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className={`${WRAP} pt-2`}>
        <ol className="flex items-center gap-2 overflow-x-auto whitespace-nowrap font-dm-mono text-[10px] uppercase tracking-[0.14em] text-[#0B0F14]/45">
          <li><Link href="/products" className="transition-colors hover:text-[#0B0F14]">{t('breadcrumbs.products')}</Link></li>
          <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
          <li><Link href={`/products/${product.category}`} className="transition-colors hover:text-[#0B0F14]">{localizedCategoryName}</Link></li>
          <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
          <li className="text-[#0B0F14]" aria-current="page">{product.name}</li>
        </ol>
      </nav>

      {/* Showcase */}
      <section className="pb-16 pt-8 md:pb-24 md:pt-12">
        <div className={WRAP}>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: gallery and technical passport */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className={`${card} flex w-full flex-col p-3 md:p-4`}>
                <ProductGallery
                  images={images}
                  productName={product.name}
                  categoryName={localizedCategoryName}
                  specImagesMap={specImagesMap}
                />

                <div className="px-3 pb-3 pt-7 md:px-4 md:pb-4">
                  <div className="mb-6 flex items-center gap-2.5">
                    <Beaker className="h-3.5 w-3.5 text-[#0B6F7B]" />
                    <span className="font-dm-mono text-[10px] uppercase tracking-[0.18em] text-[#0B0F14]/60">{t('passportTitle')}</span>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm leading-tight">
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('compoundNameLabel')}</dt>
                      <dd className="text-[15px] font-medium">{product.name}</dd>
                    </div>
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('casRegistryLabel')}</dt>
                      <dd className="font-dm-mono text-[13px] text-[#0B0F14]/80">{product.cas !== 'N/A' && product.cas !== 'Blend' ? product.cas : (product.cas === 'Blend' ? (isEs ? 'Mezcla' : 'Blend') : (isEs ? 'N/A (Peptide)' : 'N/A (Peptide)'))}</dd>
                    </div>
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('purityGradeLabel')}</dt>
                      <dd className="text-[14px] font-medium text-[#0B6F7B]">≥99.0% ({isEs ? 'Verificado por HPLC' : 'HPLC Verified'})</dd>
                    </div>
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('physicalFormLabel')}</dt>
                      <dd className="text-[14px] text-[#0B0F14]/70">{physicalForm}</dd>
                    </div>
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('recommendedStorageLabel')}</dt>
                      <dd className="text-[14px] text-[#0B0F14]/70">{recommendedStorage}</dd>
                    </div>
                    <div>
                      <dt className={`${eyebrowCls} mb-1.5`}>{t('procurementLimitLabel')}</dt>
                      <dd className="text-[14px] text-[#0B0F14]/70">{t('moqValue')}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Right: meta, selector, research, share */}
            <div className="flex flex-col lg:col-span-7">
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6EAF1] bg-white px-3.5 py-1.5 font-dm-mono text-[10px] uppercase tracking-[0.14em] text-[#0B0F14]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0B6F7B]" />
                  {t('purity')}
                </span>
                {product.cas !== 'N/A' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6EAF1] bg-white px-3.5 py-1.5 font-dm-mono text-[10px] uppercase tracking-[0.14em] text-[#0B0F14]/60">
                    {t('cas')} {product.cas}
                  </span>
                )}
              </div>

              <SplitHeading as="h1" text={product.name} className="mb-6 font-dm-sans text-[clamp(2.2rem,5vw,4.2rem)] font-light leading-[1] tracking-[-0.05em]" />

              <p className="mb-8 max-w-2xl text-[15px] leading-relaxed text-[#0B0F14]/60">
                {enrichedDescription}
              </p>

              <div className={`${card} mb-4 w-full p-6 md:p-8`}>
                <SpecSelector
                  productId={product.slug}
                  productName={product.name}
                  category={localizedCategoryName}
                  categoryPage={`/products/${product.category}`}
                  specs={Array.from(new Set(product.specs.map(s => s.split('×')[0])))}
                  kitSizes={Array.from(new Set(product.specs.map(s => parseInt(s.split('×')[1]))))}
                />
              </div>

              {/* Research paper card */}
              <div className="relative mb-2 w-full overflow-hidden rounded-[1.25rem] bg-[#0B0D10] p-6 text-white md:p-8">
                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div>
                    <Eyebrow light className="mb-3">{tr('academicTitle')}</Eyebrow>
                    <h2 className="mb-2 text-[1.5rem] font-light leading-tight tracking-[-0.03em] text-white">{product.name}</h2>
                    <p className="max-w-md text-[13px] leading-relaxed text-white/55">
                      {isEs
                        ? "Acceda a datos científicos detallados, mecanismos celulares y resultados de pureza del lote para este compuesto de investigación."
                        : "Access in-depth scientific literature, cellular signaling pathways, and HPLC batch verification for this compound."}
                    </p>
                  </div>
                  <PillButton href={`/products/${product.slug}/research`} variant="teal" className="self-start whitespace-nowrap md:self-auto">
                    {tr('readPaper')}
                  </PillButton>
                </div>
              </div>

              <ShareProduct
                title={product.name}
                url={`${process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com'}/${params.locale}/products/${product.slug}`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Details and specs */}
      <section className="pb-16 md:pb-24">
        <div className={`${WRAP} space-y-6 md:space-y-8`}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <div className={`${card} p-6 md:p-10`}>
                <h2 className={panelH2}>
                  <Beaker className="h-5 w-5 text-[#0B6F7B]" />
                  {t('specsTitle')}
                </h2>

                <div className="mb-10">
                  <h3 className={`${eyebrowCls} mb-4 !text-[10px]`}>{t('availableSizes')}</h3>
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {product.specs.map(spec => (
                      <li key={spec} className="flex items-center gap-3 rounded-full border border-[#E6EAF1] bg-[#F3F5FA] px-5 py-3.5 text-[13.5px] font-medium">
                        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#0B6F7B]" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-[#E6EAF1] pt-8 md:grid-cols-12">
                  <div className="flex flex-col justify-center rounded-[1rem] bg-[#4FC3D0]/10 p-6 md:col-span-4">
                    <div className="mb-2 flex items-center gap-2 text-[#0B6F7B]">
                      <Box className="h-5 w-5" />
                      <h3 className="text-[15px] font-medium tracking-[-0.01em]">{t('moqHeading')}</h3>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-[#0B0F14]/60">{t('moqSubtext')}</p>
                  </div>

                  <div className="rounded-[1rem] border border-[#E6EAF1] bg-[#F3F5FA] p-6 md:col-span-8">
                    <h3 className="mb-4 flex items-center gap-2 text-[15px] font-medium tracking-[-0.01em]">
                      <Zap className="h-4 w-4 text-[#0B6F7B]" />
                      {t('pricingHeading')}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { key: 'starter', range: '1-9' },
                        { key: 'tier1', range: '10-19' },
                        { key: 'tier2', range: '20-39' },
                        { key: 'tier3', range: '40+' }
                      ].map((tier) => (
                        <div key={tier.key} className="flex flex-col items-center rounded-[0.9rem] border border-[#E6EAF1] bg-white p-3 text-center">
                          <span className="mb-1 font-dm-mono text-[9px] uppercase leading-none tracking-[0.14em] text-[#0B0F14]/45">
                            {tier.key === 'starter'
                              ? t('pricing.starter')
                              : `${t('pricing.tier')} ${tier.key.replace('tier', '')}`
                            }
                          </span>
                          <span className="font-dm-mono text-[12px] tracking-tight">{tier.range} {t('pricing.kits')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Request pricing sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className={`${card} p-7 md:p-8`}>
                <h2 className="mb-3 text-[1.7rem] font-light leading-tight tracking-[-0.04em]">{t('requestPricingTitle')}</h2>
                <p className="mb-7 text-[13.5px] leading-relaxed text-[#0B0F14]/60">
                  {t('requestPricingDesc', { name: product.name })}
                </p>

                <div className="space-y-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0B0F14] px-5 py-3.5 font-dm-sans text-[13px] font-medium text-white transition-colors hover:bg-[#4FC3D0] hover:text-[#0B0F14]"
                  >
                    <Zap className="h-4 w-4" /> {t('whatsappCta')}
                  </a>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-[#E6EAF1]"></div>
                    <span className="mx-4 flex-shrink-0 font-dm-mono text-[9px] uppercase tracking-[0.18em] text-[#0B0F14]/40">{t('or')}</span>
                    <div className="flex-grow border-t border-[#E6EAF1]"></div>
                  </div>

                  <a
                    href={`mailto:sales@99purity.com?subject=Wholesale Inquiry: ${product.name}`}
                    className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#0B0F14]/15 px-5 py-3.5 font-dm-sans text-[13px] font-medium text-[#0B0F14] transition-colors hover:bg-[#0B0F14] hover:text-white"
                  >
                    <Mail className="h-4 w-4" /> {t('emailCta')}
                  </a>
                </div>

                <div className="mt-7 border-t border-[#E6EAF1] pt-6">
                  <div className="flex items-start gap-3 text-[12px] leading-relaxed text-[#0B0F14]/55">
                    <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0B6F7B]" />
                    <p>{t('confidential')}</p>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Scientific dossier */}
          <div className={`${card} w-full p-6 md:p-10`}>
            <h2 className="mb-2 text-[clamp(1.5rem,2.4vw,2.1rem)] font-light leading-tight tracking-[-0.04em]">
              {isEs ? "Dossier Clínico e Índice Técnico" : "Clinical Dossier & Technical Digest"}
            </h2>
            <p className={`${eyebrowCls} mb-7 !text-[10px]`}>
              {isEs ? "Perfil de referencia de datos químicos y especificaciones de laboratorio." : "Factual reference profile and clinical data specifications."}
            </p>

            <div className="max-w-4xl space-y-5 text-[14px] leading-relaxed text-[#0B0F14]/65">
              <p>
                {applicationProfile}
                            </p>
              <p>
                {qualityAssurance}
              </p>
            </div>

            {/* Structured procurement profile */}
            <div className="mt-8 rounded-[1rem] bg-[#F3F5FA] p-6">
              <div className="mb-5 flex items-center gap-2.5">
                <Beaker className="h-4 w-4 flex-shrink-0 text-[#0B6F7B]" />
                <h3 className="font-dm-mono text-[11px] uppercase tracking-[0.14em]">
                  {isEs ? "Perfil Estructurado de Adquisición y Referencia Científica" : "Structured Procurement Profile & Technical Reference"}
                </h3>
              </div>
              <ul className="grid grid-cols-1 gap-x-8 gap-y-4 text-[13px] text-[#0B0F14]/65 md:grid-cols-2">
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Nombre del Compuesto" : "Compound Reference"}</strong> {product.name}</li>
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Registro CAS" : "CAS Registry"}</strong> {product.cas !== 'N/A' ? product.cas : 'Peptide Specific'}</li>
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Grado Analítico" : "Analytical Grade"}</strong> &ge;99.0% High-Purity Research Standard</li>
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Uso Autorizado" : "Authorized Intended Use"}</strong> Strictly for Laboratory Research Purposes Only</li>
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Distribución" : "Supply Availability"}</strong> {isSpray ? 'Pre-Dissolved Spray Bulk Kits (10-unit standard)' : 'Lyophilized Bulk Kits (10-vial standard)'}</li>
                <li><strong className={`${eyebrowCls} mb-0.5 block !text-[#0B0F14]/50`}>{isEs ? "Distribuidor Global" : "Global Authorized Distributor"}</strong> 99 Purity Wholesale</li>
              </ul>
            </div>

            {/* Analytical QA */}
            <div className="mt-8 border-t border-[#E6EAF1] pt-8">
              <h3 className="mb-3 text-[1.15rem] font-medium tracking-[-0.02em]">
                {isEs ? "Protocolo de Control de Calidad Analítica" : "Analytical Quality Assurance Loop"}
              </h3>
              <p className="mb-6 max-w-4xl text-[13.5px] leading-relaxed text-[#0B0F14]/60">
                {qualityLoop}
              </p>
              <ul className="grid grid-cols-1 gap-3 text-[13px] font-medium sm:grid-cols-3">
                <li className="flex items-center gap-3 rounded-[0.9rem] border border-[#E6EAF1] px-5 py-4"><CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#0B6F7B]" /> HPLC Purity Verified</li>
                <li className="flex items-center gap-3 rounded-[0.9rem] border border-[#E6EAF1] px-5 py-4"><CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#0B6F7B]" /> LC-MS Mass Checked</li>
                <li className="flex items-center gap-3 rounded-[0.9rem] border border-[#E6EAF1] px-5 py-4"><CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#0B6F7B]" /> Nitrogen Purged Stability</li>
              </ul>
            </div>
          </div>

          {/* COA banner */}
          <div className={`${card} flex w-full flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center md:p-8`}>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[#F3F5FA] text-[#0B6F7B]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[1.2rem] font-normal tracking-[-0.03em]">{t('coaTitle')}</h2>
                <p className="text-[13px] text-[#0B0F14]/55">{t('coaDesc')}</p>
              </div>
            </div>
            <button className="whitespace-nowrap rounded-full bg-[#0B0F14] px-6 py-3 font-dm-sans text-[13px] font-medium text-white transition-colors hover:bg-[#4FC3D0] hover:text-[#0B0F14]">
              {t('requestCoa')}
            </button>
          </div>
        </div>
      </section>

      {/* FAQ (localized B2B research FAQs for every compound) */}
      <ProductFaq
        id="product-faq"
        eyebrow="FAQ"
        title={isEs ? `${product.name} Preguntas Frecuentes` : `${product.name} Procurement FAQ`}
        subtitle={isEs ? `Orientación completa de adquisición institucional, verificación de calidad HPLC y detalles de entrega para ${product.name} al por mayor.` : `Complete institutional procurement guidance, quality verification protocols, and delivery details for bulk wholesale ${product.name}.`}
        items={faqs}
        className="border-t border-[#E6EAF1]"
      />

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className={`${SECTION} border-t border-[#E6EAF1]`}>
          <div className={WRAP}>
            <SplitHeading text={t('relatedTitle')} className={`${h2} mb-10 md:mb-14`} />
            <RevealGroup className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map(rp => {
                const rpSpecMap = productSpecImagesMap[rp.slug as keyof typeof productSpecImagesMap] || {};
                const rpImages = Object.values(rpSpecMap);
                const productImage = rpImages.length > 0 ? rpImages[0] : "";
                return (
                  <ProductCard
                    key={rp.slug}
                    product={rp}
                    imageSrc={productImage ? `/product-images/${productImage}` : null}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    description={t.has(`descriptions.${rp.slug}`) ? t(`descriptions.${rp.slug}`) : rp.description}
                  />
                );
              })}
            </RevealGroup>
          </div>
        </section>
      )}

      {/* Available for wholesale in: location cross-links */}
      <section className="border-t border-[#E6EAF1] bg-white py-14 md:py-16">
        <div className={WRAP}>
          <h2 className="mb-3 text-[clamp(1.5rem,2.6vw,2.2rem)] font-light leading-tight tracking-[-0.04em]">
            {isEs ? `${product.name} Al Por Mayor Disponible En` : `Wholesale ${product.name} Available In`}
          </h2>
          <p className="mb-8 max-w-2xl text-[14px] leading-relaxed text-[#0B0F14]/60">
            {isEs
              ? 'Suministramos a instituciones y laboratorios autorizados en todo Estados Unidos. Explore nuestros centros regionales para conocer los plazos de entrega y la cobertura local.'
              : 'We supply licensed institutions and laboratories nationwide. Browse our regional hubs for local delivery timelines and coverage.'}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {matchedLocations.map((loc) => (
              <Link
                key={loc.href}
                href={loc.href}
                className="inline-flex items-center gap-2 rounded-full border border-[#E6EAF1] bg-[#F3F5FA] px-4 py-2.5 text-[13px] font-medium text-[#0B0F14]/70 transition-colors hover:border-[#4FC3D0] hover:text-[#0B6F7B]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#0B6F7B]" />
                {loc.label}
              </Link>
            ))}
            <Link
              href="/locations"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0F14] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1b232d]"
            >
              {isEs ? 'Ver Todas las Ubicaciones' : 'Browse All Locations'} <ArrowUpRight className="h-3.5 w-3.5 text-[#4FC3D0]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile sticky CTA (small screens only) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E6EAF1] bg-white/95 p-4 backdrop-blur lg:hidden">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B0F14] py-3.5 font-dm-sans text-[13px] font-medium text-white"
        >
          <Zap className="h-4 w-4 text-[#4FC3D0]" /> {t('requestPricingTitle')}
        </a>
      </div>
    </PageShell>
  );
}
