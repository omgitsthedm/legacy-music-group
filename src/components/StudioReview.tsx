const reviews = {
  dallas: {
    excerpt: "I can't believe Dallas has such a place.",
    url: 'https://maps.app.goo.gl/Db6zSnZPYQb1UbH16',
  },
  lounge: {
    excerpt: 'But the best part is the LOUNGE. A+',
    url: 'https://maps.app.goo.gl/orQWdnME51QqAPSt8',
  },
  booking: {
    excerpt: 'The recording process was relaxed and productive.',
    url: 'https://maps.app.goo.gl/YRmtKmyJuTS3xD6z8',
  },
  music: {
    excerpt: 'High Quality, Dope Atmosphere and the engineer was efficient and engaged.',
    url: 'https://maps.app.goo.gl/8S3L5SMP1UhWJXEX7',
  },
} as const

export default function StudioReview({ review }: { review: keyof typeof reviews }) {
  const { excerpt, url } = reviews[review]
  const quoteId = `studio-review-${review}-quote`
  const sourceId = `studio-review-${review}-source`

  return (
    <a className="studio-review" href={url} target="_blank" rel="noopener noreferrer" aria-labelledby={`${quoteId} ${sourceId}`}>
      <blockquote id={quoteId} cite={url}>“{excerpt}”</blockquote>
      <span id={sourceId} className="studio-review-source">Read on Google<span className="sr-only"> Maps (opens in a new tab)</span></span>
    </a>
  )
}
