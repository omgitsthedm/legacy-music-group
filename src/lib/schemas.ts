import { SITE } from './seo'
import { contact, pricingTiers, alaCarteServices } from './data'

const BUSINESS = {
  legalName: 'Legacy Music Group',
  description: 'Recording and music production at 2815 Main St, Suite A, in Deep Ellum, Dallas. Music, narration, voiceover, podcasts, mixing and mastering.',
  address: {
    street: '2815 Main St, Suite A',
    city: 'Dallas',
    region: 'TX',
    postal: '75226',
    country: 'US',
    neighborhood: 'Deep Ellum',
  },
  email: 'mz@legacymusicgroup.com',
  priceRange: '$$',
  sameAs: [
    'https://www.instagram.com/legacymusicgroup/',
    'https://www.facebook.com/theLegacymusicgroup',
    'https://twitter.com/LegacyMusicGrp',
    'https://www.youtube.com/channel/UCT43C_YONC9axTl3IMwgdVw',
    'https://www.linkedin.com/company/legacymusicgroup',
  ],
} as const

const ORG_REF = `${SITE.url}/#organization`
const LOCAL_REF = `${SITE.url}/#localbusiness`

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_REF,
  name: BUSINESS.legalName,
  url: SITE.url,
  description: BUSINESS.description,
  sameAs: BUSINESS.sameAs,
  contactPoint: {
    '@type': 'ContactPoint',

    contactType: 'customer service',
    email: BUSINESS.email,
    areaServed: 'US',
    availableLanguage: 'English',
  },
}

export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': LOCAL_REF,
  name: BUSINESS.legalName,
  description: BUSINESS.description,
  url: SITE.url,

  email: BUSINESS.email,
  hasMap: contact.maps.google,
  geo: { '@type': 'GeoCoordinates', latitude: contact.latitude, longitude: contact.longitude },
  parentOrganization: { '@id': ORG_REF },
  priceRange: BUSINESS.priceRange,
  image: `${SITE.url}/images/og-legacy-studio.jpg`,
  sameAs: [...BUSINESS.sameAs, contact.maps.google, 'https://maps.apple.com/place?place-id=I639F2676ED4BFAAA'],
  address: {
    '@type': 'PostalAddress',
    streetAddress: BUSINESS.address.street,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.region,
    postalCode: BUSINESS.address.postal,
    addressCountry: BUSINESS.address.country,
  },
  areaServed: [
    { '@type': 'City', name: 'Dallas' },
    { '@type': 'City', name: 'Fort Worth' },
    { '@type': 'AdministrativeArea', name: 'Dallas-Fort Worth Metroplex' },
    { '@type': 'Place', name: 'Deep Ellum' },
    { '@type': 'Place', name: 'Uptown Dallas' },
    { '@type': 'Place', name: 'Bishop Arts District' },
    { '@type': 'City', name: 'Plano' },
    { '@type': 'City', name: 'Frisco' },
    { '@type': 'City', name: 'Richardson' },
  ],

}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  publisher: { '@id': ORG_REF },
  inLanguage: 'en-US',
}

// The rates page is the source of the catalog. Its 14 entries are visible
// offers. No wholesale availability, instant booking or unlisted rates.
export const studioRateCatalog = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  '@id': SITE.url + '/pricing#catalog',
  url: SITE.url + '/pricing',
  name: 'Legacy Music Group studio rates',
  itemListElement: [...pricingTiers, ...alaCarteServices].map(row => {
    const hourly = row.price.endsWith('/hour') || ('unit' in row && row.unit.startsWith('/hour'))
    const base = /^\$([\d,]+)(\+|\/hour)?$/.exec(row.price)
    const quoted = row.name === 'Listening Parties' || !base
    const description = 'unit' in row ? row.price + ' ' + row.unit : row.description
    return {
      '@type': 'Offer',
      name: row.name,
      description,
      url: SITE.url + '/pricing',
      seller: { '@id': LOCAL_REF },
      itemOffered: { '@type': 'Service', name: row.name, provider: { '@id': LOCAL_REF } },
      ...(row.name === 'Recording + Mixing' ? {
        eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 2, unitCode: 'HUR' },
      } : {}),
      ...(!quoted ? { priceSpecification: {
        '@type': hourly ? 'UnitPriceSpecification' : 'PriceSpecification',
        priceCurrency: 'USD',
        [base[2] === '+' ? 'minPrice' : 'price']: Number(base[1].replaceAll(',', '')),
        ...(hourly ? { unitCode: 'HUR', unitText: 'hour' } : {}),
      } } : {}),
    }
  }),
}

// --- FAQ ----------------------------------------------------------------

export interface FaqEntry {
  question: string
  answer: string
}

/**
 * FAQ markup mirrors the same questions and answers shown on the page.
 * It does not imply eligibility for a Google FAQ rich result.
 */
export const buildFaqSchema = (entries: FaqEntry[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: entries.map((e) => ({
    '@type': 'Question',
    name: e.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: e.answer,
    },
  })),
})

// --- Person --------------------------------------------------------------

export const buildPersonSchema = (engineer: {
  id: string
  name: string
  specialty: string
  image: string
  bio: string
  credits?: { artist: string; track?: string; spotifyUri?: string }[]
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE.url}/engineers/${engineer.id}#person`,
  name: engineer.name,
  jobTitle: engineer.specialty,
  ...(engineer.id === 'matthew' ? {} : { worksFor: { '@id': ORG_REF } }),
  description: engineer.bio,
  url: `${SITE.url}/engineers/${engineer.id}`,
  ...(engineer.credits && engineer.credits.length > 0
    ? {
        knowsAbout: Array.from(new Set(engineer.credits.map((c) => c.artist))),
      }
    : {}),
})

// --- Breadcrumb ----------------------------------------------------------

export const buildBreadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: `${SITE.url}${item.path}`,
  })),
})

// --- Service -------------------------------------------------------------

export interface ServiceSchemaInput {
  sessionPath?: '/music' | '/spoken-word'
  name: string
  slug: string
  description: string
  serviceType?: string
  photo?: string
  startingPrice?: string
  faqs?: FaqEntry[]
}

/**
 * Service schema — applied to /services and per-service landing pages
 * (rap-recording, r-and-b, podcasts, voiceover, artist-development).
 * Bundles in `Offer` if pricing is known.
 */
export const buildServiceSchema = (s: ServiceSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE.url}${s.sessionPath ?? `/services/${s.slug}`}#service`,
  name: s.name,
  description: s.description,
  provider: { '@id': LOCAL_REF },
  serviceType: s.serviceType ?? s.name,
  ...(s.photo ? { image: new URL(s.photo, SITE.url).href } : {}),
  areaServed: [
    { '@type': 'City', name: 'Dallas' },
    { '@type': 'AdministrativeArea', name: 'Dallas-Fort Worth Metroplex' },
  ],
  url: `${SITE.url}${s.sessionPath ?? `/services/${s.slug}`}`,
  ...(s.startingPrice
    ? {
        offers: {
          '@type': 'Offer',
          url: SITE.url + '/pricing',
          ...(s.slug === 'artist-development' ? {} : {
            eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 2, unitCode: 'HUR' },
          }),
          price: s.startingPrice,
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            unitText: s.slug === 'artist-development' ? 'consultation' : 'hour',
            price: s.startingPrice,
            priceCurrency: 'USD',
          },
        },
      }
    : {}),
})

// --- Product (gear items) ------------------------------------------------

export interface ProductSchemaInput {
  name: string
  brand?: string
  category: string
  description?: string
  image?: string
}

export const buildProductSchema = (p: ProductSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
  category: p.category,
  ...(p.description ? { description: p.description } : {}),
  ...(p.image ? { image: `${SITE.url}${p.image}` } : {}),
})

// --- Place (neighborhood pages) ------------------------------------------

export interface PlaceSchemaInput {
  name: string
  slug: string
  description: string
  containedInPlace?: string
  geo?: { latitude: number; longitude: number }
}

export const buildPlaceSchema = (p: PlaceSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Place',
  '@id': `${SITE.url}/neighborhoods/${p.slug}#place`,
  name: p.name,
  description: p.description,
  url: `${SITE.url}/neighborhoods/${p.slug}`,
  ...(p.containedInPlace
    ? {
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: p.containedInPlace,
        },
      }
    : {}),
  ...(p.geo
    ? {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: p.geo.latitude,
          longitude: p.geo.longitude,
        },
      }
    : {}),
})

// --- Article (blog) ------------------------------------------------------

export interface ArticleSchemaInput {
  slug: string
  title: string
  description: string
  datePublished: string
  dateModified?: string
  author?: string
  image?: string
}

export const buildArticleSchema = (a: ArticleSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  '@id': `${SITE.url}/blog/${a.slug}#article`,
  headline: a.title,
  description: a.description,
  image: `${SITE.url}${a.image ?? '/images/og-legacy-studio.jpg'}`,
  datePublished: a.datePublished,
  dateModified: a.dateModified ?? a.datePublished,
  author: {
    '@type': a.author ? 'Person' : 'Organization',
    name: a.author ?? 'Legacy Music Group',
  },
  publisher: { '@id': ORG_REF },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': `${SITE.url}/blog/${a.slug}`,
  },
})

// --- Event ---------------------------------------------------------------

export interface EventSchemaInput {
  name: string
  startDate: string
  endDate?: string
  description: string
  url?: string
  image?: string
  /** Override location when the event is hosted off-site (e.g. Legacy Live at TX Tea Room) */
  location?: {
    name: string
    addressLocality?: string
    addressRegion?: string
  }
  /** Free-form free admission flag */
  isFree?: boolean
}

export const buildEventSchema = (e: EventSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: e.name,
  startDate: e.startDate,
  ...(e.endDate ? { endDate: e.endDate } : {}),
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: e.location
    ? {
        '@type': 'Place',
        name: e.location.name,
        ...(e.location.addressLocality || e.location.addressRegion
          ? {
              address: {
                '@type': 'PostalAddress',
                ...(e.location.addressLocality
                  ? { addressLocality: e.location.addressLocality }
                  : {}),
                ...(e.location.addressRegion
                  ? { addressRegion: e.location.addressRegion }
                  : {}),
              },
            }
          : {}),
      }
    : { '@id': LOCAL_REF },
  description: e.description,
  ...(e.url ? { url: e.url } : {}),
  ...(e.image ? { image: `${SITE.url}${e.image}` } : {}),
  organizer: { '@id': ORG_REF },
  ...(e.isFree
    ? {
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      }
    : {}),
})

// --- ItemList (for collection pages: blog, services, engineers) ---------

export const buildItemListSchema = (
  name: string,
  items: { name: string; url: string }[],
) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    url: `${SITE.url}${item.url}`,
  })),
})
