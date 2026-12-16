export const CURRENT_LEGACY_SITE = import.meta.env.VITE_SITE_ORIGIN
export const BOOKING_HANDOFF_URL = 'mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request'
export const CONTACT_HANDOFF_URL = '/contact'
export const TERMS_HANDOFF_URL = '/terms'

// Keep editable drafts in the visitor's mail app. Never send or save a request here.
export function studioDraft(subject: string, prompts: readonly string[]) {
  const body = [
    'Hi Legacy,', '', ...prompts, '',
    'Could you confirm availability and the total cost?', '', 'Thanks!',
  ].join('\r\n')
  return BOOKING_HANDOFF_URL.split('?')[0] + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
}

const sessionNotes: Record<string, { guide: string; prompt: string }> = {
  audiobooks: { guide: 'book', prompt: 'Word count, narrator and chapter count' },
  'band-recording': { guide: 'band', prompt: 'Lineup, instruments and what we want to track together' },
  'singer-songwriter': { guide: 'song', prompt: 'Songs, instruments and a link to my demo if available' },
  'mixing-mastering': { guide: 'mix', prompt: 'Number of songs, track count and mixes or masters needed' },
  'music-production': { guide: 'production', prompt: 'The sound I have in mind and a reference track' },
  'rap-recording': { guide: 'song', prompt: 'Songs, beat files, doubles and ad-libs' },
  'r-and-b': { guide: 'song', prompt: 'Songs, harmonies and vocal parts' },
  podcasts: { guide: 'podcast', prompt: 'Number of voices, episode length and editing needs' },
  voiceover: { guide: 'voice', prompt: 'Word count, running time and delivery format' },
  'artist-development': { guide: 'release', prompt: 'My next release and what I want to discuss' },
}

export function serviceDraft(slug: string, name: string) {
  const brief = sessionNotes[slug]
  return {
    guide: brief?.guide ?? 'song',
    href: studioDraft(name + ' inquiry', [
      'I’m interested in ' + name + '.', '',
      (brief?.prompt ?? 'Project') + ': ', 'Preferred dates: ', 'Deadline: ',
    ]),
  }
}
