import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Clock } from 'lucide-react'
import FaqList from '../components/FaqList'
import ScrollReveal from '../components/ScrollReveal'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { blogPosts } from '../lib/data'
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'

export default function BlogPost() {
  usePageColor(pageColors.ink)
  const { slug } = useParams()
  const post = blogPosts.find((p) => p.slug === slug)

  useSeo({
    title: post ? post.title : 'Article',
    description: post ? post.excerpt : 'Article on legacymusicgroup.com',
    path: post ? `/blog/${post.slug}` : '/blog',
    ogImage: post?.image,
    ogType: 'article',
  })

  if (!post) {
    return (
      <div className="pt-40 pb-20 text-center px-4">
        <h1 className="font-display text-3xl text-[#F5F0E8]">Article not found</h1>
        <Link to="/blog" className="mt-4 inline-block text-[#F2B11F] hover:underline">
          Back to journal
        </Link>
      </div>
    )
  }

  const lead = describeImage(post.image, 'Inside Legacy Music Group in Deep Ellum, Dallas.')

  return (
    <div className="pt-20">
      <JsonLd
        id={`blog-${post.slug}-article`}
        data={buildArticleSchema({
          slug: post.slug,
          title: post.title,
          description: post.excerpt,
          datePublished: post.datePublished,
          dateModified: post.dateModified,
          image: post.image,
        })}
      />
      <JsonLd
        id={`blog-${post.slug}-breadcrumb`}
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      {post.faqs && post.faqs.length > 0 && (
        <JsonLd id={`blog-${post.slug}-faq`} data={buildFaqSchema(post.faqs)} />
      )}

      <section className="pt-[clamp(4rem,8vw,6rem)] pb-8 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[760px]">
          <ScrollReveal>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 font-body text-[0.9rem] text-[#A9A3B8] hover:text-[#F5F0E8] transition-colors duration-300 mb-6"
            >
              <ChevronLeft size={16} /> All Articles
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <span className="font-body text-[0.7rem] uppercase tracking-[1.5px] text-[#F2B11F] font-medium">
                {post.category}
              </span>
              <span className="font-body text-[0.7rem] uppercase tracking-[1.5px] text-[#A9A3B8] flex items-center gap-1">
                <Clock size={11} /> {post.readMins} min read
              </span>
              <span className="font-body text-[0.7rem] uppercase tracking-[1.5px] text-[#A9A3B8]">
                {new Date(post.datePublished).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <h1
              data-speakable
              className="font-display text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.1] tracking-[-1.5px] text-[#F5F0E8]"
            >
              {post.title}
            </h1>
            <p
              data-speakable
              className="font-body text-[1.1rem] text-[#A9A3B8] mt-4 leading-[1.7]"
            >
              {post.excerpt}
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-10">
        <div className="mx-auto max-w-[900px]">
          <ScrollReveal>
            <div className="frame frame-soft aspect-[4/3] bg-[#15111C] sm:aspect-[16/9]">
              <img
                src={lead.src}
                alt={lead.alt}
                width={lead.width}
                height={lead.height}
                className="h-full w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      <article className="pb-12 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[760px] space-y-10">
          {post.sections.map((section, i) => (
            <ScrollReveal key={i}>
              <section className="space-y-4">
                <h2
                  data-speakable
                  className="font-display text-[clamp(1.5rem,2.5vw,1.875rem)] leading-[1.2] text-[#F5F0E8]"
                >
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, j) => (
                  <p
                    key={j}
                    className="font-body text-[1.05rem] text-[#A9A3B8] leading-[1.8]"
                  >
                    {p}
                  </p>
                ))}
              </section>
            </ScrollReveal>
          ))}
        </div>
      </article>

      {post.faqs && post.faqs.length > 0 && (
        <section className="px-[clamp(1.25rem,5vw,4rem)] py-12">
          <div className="mx-auto max-w-[760px]">
            <ScrollReveal className="mb-6">
              <h2
                data-speakable
                className="font-display text-[clamp(1.5rem,2.5vw,1.875rem)] text-[#F5F0E8]"
              >
                FAQ
              </h2>
            </ScrollReveal>
            <ScrollReveal>
              <FaqList faqs={post.faqs} />
            </ScrollReveal>
          </div>
        </section>
      )}

      {post.related && post.related.length > 0 && (
        <section className="py-12 px-[clamp(1.25rem,5vw,4rem)]">
          <div className="mx-auto max-w-[760px]">
            <ScrollReveal>
              <h2 className="eyebrow text-[#F2B11F] mb-4">
                Related
              </h2>
              <ul className="space-y-2">
                {post.related.map((r) => (
                  <li key={r.href}>
                    <Link
                      to={r.href}
                      className="link-underline inline-flex items-center pb-1 font-body text-[1rem] text-[#F5F0E8]"
                    >
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </section>
      )}

      <CloseCall
        eyebrow="Ready to make your record?"
        title={<>Choose a service.<br />Book the room.</>}
        voice="Check the session details, then book with Legacy."
        image={studioImages.bRoomViolet}
        shape="arch"
        object={studioImages.cutPiano}
        objectClass="w-[56%] -left-[6%] -bottom-[5%]"
        secondary={{ to: '/blog', label: 'Back to the journal' }}
      />
    </div>
  )
}
