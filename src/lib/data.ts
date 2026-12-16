/**
 * Centralized data store. PLACEHOLDER markers note temporary content; the
 * full inventory + swap-out instructions live in PLACEHOLDERS.md.
 */

import type { FaqEntry } from './schemas'

// =========================================================================
// CONTACT INFO (REAL — sourced from legacymusicgroup.com 2026-05-07)
// =========================================================================

export const contact = {
  "phone": "(214) 377-9729",
  "phoneE164": "+12143779729",
  "email": "mz@legacymusicgroup.com",
  "addressLine1": "2815 Main St, Suite A",
  "addressLine2": "Dallas, TX 75226",
  "latitude": 32.784289,
  "longitude": -96.782844,
  "maps": {
    "google": "https://www.google.com/maps?cid=2313205089437190407",
    "apple": "https://maps.apple.com/?daddr=2815%20Main%20St%20Suite%20A%2C%20Dallas%2C%20TX%2075226&dirflg=d"
  },
  "ownerTagline": "Recording and music production at 2815 Main Street in Deep Ellum, Dallas. Vocals, mixing, mastering, and help with the business behind your music.",
  "social": {
    "instagram": "https://www.instagram.com/legacymusicgroup/",
    "facebook": "https://www.facebook.com/theLegacymusicgroup",
    "twitter": "https://twitter.com/LegacyMusicGrp",
    "youtube": "https://www.youtube.com/channel/UCT43C_YONC9axTl3IMwgdVw",
    "linkedin": "https://www.linkedin.com/company/legacymusicgroup"
  }
}

// =========================================================================
// ENGINEERS
// =========================================================================

export interface EngineerCredit {
  artist: string
  track?: string
  spotifyUri?: string
  appleMusicUri?: string
  year?: string
}

export interface Engineer {
  id: string
  name: string
  specialty: string
  image: string
  bio: string
  stats: { experience: string; projects: string; highlight: string }
  genres: string[]
  /** Service slugs this engineer specializes in (links to /services/[slug]) */
  serviceSlugs: string[]
  samples: { title: string; artist: string; duration: string }[]
  /** PLACEHOLDER: real artist track credits with Spotify/AM embeds */
  credits: EngineerCredit[]
}

// Former roster withheld pending current staff confirmation.
export const engineers: Engineer[] = []

// =========================================================================
// SERVICES (genre / category landing pages)
// =========================================================================

export interface Service {
  slug: string
  name: string
  shortName: string
  category: 'recording' | 'production' | 'creative'
  oneLiner: string
  hero: string
  intro: string
  /** Used in page body — short paragraphs */
  body: string[]
  /** Bullet list items — what's included */
  whatsIncluded: string[]
  /** Pricing teaser ("from $X") — full pricing on /pricing */
  startingPrice: string
  /** SEO keywords/queries this page targets */
  targetQueries: string[]
  faqs: FaqEntry[]
  image: string
  /** Engineer IDs who specialize in this service */
  recommendedEngineerIds: string[]
}

export const services: Service[] = [
  {
    "slug": "audiobooks",
    "name": "Audiobook Recording in Dallas",
    "shortName": "Audiobooks",
    "category": "recording",
    "oneLiner": "Narrate your book in our isolated booth in Deep Ellum.",
    "hero": "/images/editorial/vocal-booth-door-1280.webp",
    "intro": "Start with a page that sounds like the rest of your book. If you’re reading a novel, bring a scene with dialogue. For nonfiction, pick a passage with a few difficult names.",
    "body": [
      "For a first estimate, time yourself reading that page aloud. At 150 words a minute, a 45,000-word book runs about five hours before pauses, retakes or edits. Studio time will be longer.",
      "For a return session, send the chapter and time of the line you want to replace. A few seconds of the original read on either side help us match your pace."
    ],
    "whatsIncluded": [
      "Word count and sample chapter",
      "Pronunciation notes and character names",
      "Publisher’s file requirements and deadline"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "audiobook recording dallas"
    ],
    "faqs": [
      {
        "question": "Do I pay by the finished hour?",
        "answer": "Recording + Mixing is $100 an hour with a two-hour minimum. Ask for editing and chapter delivery to be quoted separately."
      },
      {
        "question": "Can I narrate my own book?",
        "answer": "Yes. Bring a marked copy and let us know whether you want to record a sample first or plan several chapters."
      }
    ],
    "image": "/images/editorial/vocal-booth-door-1280.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "band-recording",
    "name": "Band Recording in Dallas",
    "shortName": "Bands",
    "category": "recording",
    "oneLiner": "Plan a full band session or add parts to an existing track.",
    "hero": "/images/control-room-a.webp",
    "intro": "If the song depends on the drummer following the singer, tell us. That changes how we plan the take. Send a rehearsal recording and tell us who needs to hear whom.",
    "body": [
      "At our Deep Ellum studio, we can plan around Control Room A, the B Room and the isolated booth. Send your lineup before you load in so we can confirm which parts can go down together.",
      "Adding a guitar part to a track recorded at home? Export a rough mix from the start of the song. Leave the count-in and send the tempo if you used a click."
    ],
    "whatsIncluded": [
      "Lineup and instruments you’ll bring",
      "Rehearsal recording and song lengths",
      "Parts you want to play together"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "band recording dallas"
    ],
    "faqs": [
      {
        "question": "Can we track the whole band live?",
        "answer": "It depends on the instruments and how much separation you need. Email the lineup and amp list before choosing a date so we can confirm the setup."
      },
      {
        "question": "What should we budget for tracking?",
        "answer": "Recording + Mixing is $100 an hour with a two-hour minimum. Allow time for setup and playback. Mastering is separate."
      }
    ],
    "image": "/images/control-room-a.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "singer-songwriter",
    "name": "Singer-Songwriter Demos in Dallas",
    "shortName": "Songwriter demos",
    "category": "recording",
    "oneLiner": "Record a demo with your voice and a piano or guitar.",
    "hero": "/images/b-room-keys.webp",
    "intro": "If you have a voice memo and a verse you love, start there. Send the recording and tell us what you want someone to hear in the first thirty seconds.",
    "body": [
      "The B Room at our Deep Ellum studio has a piano and acoustic guitar. Tell us what you play and what you plan to bring. If you need another musician, ask about availability and cost first.",
      "For a pitch, tell us who will hear it. A single vocal and instrument might be enough. If you’re planning to build a full arrangement later, ask for separate tracks before the session."
    ],
    "whatsIncluded": [
      "Voice memo or rehearsal take",
      "Lyrics and chords in your key",
      "A date for the pitch or rehearsal"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "singer-songwriter demos dallas"
    ],
    "faqs": [
      {
        "question": "Do I need a finished backing track?",
        "answer": "No. You can accompany yourself. If you want a producer to build a beat, ask about custom production before reserving recording time."
      },
      {
        "question": "Can I record just one song?",
        "answer": "Yes. Recording + Mixing starts at two hours for $200."
      }
    ],
    "image": "/images/b-room-keys.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "mixing-mastering",
    "name": "Mixing & Mastering in Dallas",
    "shortName": "Mixing & mastering",
    "category": "production",
    "oneLiner": "Mixing starts at $150. Mastering is $30.",
    "hero": "/images/control-room-console.webp",
    "intro": "If the vocal gets buried in the chorus, send the separate tracks for a mix. If the balance already feels right and you’re preparing the song for release, send the stereo mix for mastering.",
    "body": [
      "For a mix at Legacy in Deep Ellum, export each part from the same start point so everything lines up. Include the rough bounce you’ve been listening to. If a vocal effect is part of the sound, send that version too.",
      "For a master, send the full-resolution mix and tell us where it will be released. For an EP, include the running order and any transitions between songs."
    ],
    "whatsIncluded": [
      "A rough mix and one reference song",
      "Time stamps for changes you want",
      "Versions you need, such as clean or instrumental"
    ],
    "startingPrice": "Mixing from $150",
    "targetQueries": [
      "mixing & mastering dallas"
    ],
    "faqs": [
      {
        "question": "Can you mix a song I recorded at home?",
        "answer": "Yes. Send a rough mix and track count first so we can quote the work before you upload the full session."
      },
      {
        "question": "Is mastering included in a mix?",
        "answer": "They are priced separately on the studio menu. Mixing starts at $150 and mastering costs $30. Confirm revisions and alternate versions in the quote."
      }
    ],
    "image": "/images/control-room-console.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "music-production",
    "name": "Custom Music Production in Dallas",
    "shortName": "Custom beat production",
    "category": "production",
    "oneLiner": "Work one-on-one with a producer on a custom beat.",
    "hero": "/images/b-room-desk.webp",
    "intro": "Bring a hook, a scratch vocal or a drum pattern. If you already have a melody, send a phone recording so the producer can hear where the words land.",
    "body": [
      "At Legacy in Deep Ellum, the custom production session focuses on building a beat around your song. Pick one or two references and point to a specific moment, like the bass dropping out under a verse.",
      "If you want to cut a final vocal too, tell us before you book. We’ll separate the production work from the recording time in your quote."
    ],
    "whatsIncluded": [
      "Rough vocal or melody",
      "Tempo and key if you know them",
      "Plans for the release and the files you need"
    ],
    "startingPrice": "$500 custom beat",
    "targetQueries": [
      "custom music production dallas"
    ],
    "faqs": [
      {
        "question": "What does custom production cost?",
        "answer": "The studio lists one-on-one beat production at $500. Ask which versions, revisions and files are included before booking."
      },
      {
        "question": "Who owns the finished beat?",
        "answer": "Agree on rights, credits and any splits with the producer in writing before work begins. The listed price alone does not specify those terms."
      }
    ],
    "image": "/images/b-room-desk.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "rap-recording",
    "name": "Rap Recording in Dallas",
    "shortName": "Rap Recording",
    "category": "recording",
    "oneLiner": "Vocal tracking, doubles and ad-libs.",
    "hero": "/images/iso-booth-mic.webp",
    "intro": "Cut the lead and doubles in the vocal booth, then listen against the beat in Control Room A.",
    "body": [
      "A stereo beat is enough for tracking vocals. Individual stems give the engineer more control at mixdown. Bring lyrics and a rough bounce of the arrangement.",
      "Recording + Mixing is $100 an hour with a two-hour minimum. Standalone mixing starts at $150; mastering is listed at $30. Ask for the scope and total for your song before you book."
    ],
    "whatsIncluded": [
      "Current beat and lyrics",
      "Reference tracks and notes on the vocal sound",
      "A list of lead parts, doubles, and ad-libs",
      "Time for setup, takes, and playback",
      "An agreed file list and delivery date"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "rap recording studio dallas",
      "hip hop studio dallas",
      "rap studio deep ellum",
      "rap studio dallas tx"
    ],
    "faqs": [
      {
        "question": "How many songs can I record in one session?",
        "answer": "That depends on the parts, takes, and work each song needs. Send a demo and your goals to the studio so the team can help you choose enough time."
      },
      {
        "question": "Can Legacy mix and master my rap track?",
        "answer": "Yes. Recording + Mixing is $100 an hour. For existing tracks, standalone mixing starts at $150 and mastering is listed at $30. Confirm your track count, edits, revisions, and final file needs for a quote."
      },
      {
        "question": "Can I bring my producer?",
        "answer": "Include your producer and guest count in the session inquiry so the studio can arrange space."
      }
    ],
    "image": "/images/iso-booth-mic.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "r-and-b",
    "name": "R&B Recording in Dallas",
    "shortName": "R&B Recording",
    "category": "recording",
    "oneLiner": "Lead vocals, harmonies and overdubs.",
    "hero": "/images/vocal-mic.webp",
    "intro": "Bring your instrumental and any harmony ideas. We can track the lead first, then layer the backing vocals.",
    "body": [
      "Start with the lead melody and lyrics. Mark where you want harmonies, doubles, or a spoken line. A rough phone demo can help explain the idea before the session.",
      "Legacy records vocals across genres. Its published equipment list includes a Neumann U 87, an AKG C414, and an Avalon 737. Talk through your voice and the sound you want with the engineer.",
      "If your song needs live instruments, guest singers, or new production, discuss that scope before you book. Recording, mixing, and mastering each need their own place in the plan."
    ],
    "whatsIncluded": [
      "Lead melody and lyrics",
      "Harmony and backing-vocal notes",
      "A current instrumental or demo",
      "Reference tracks for tone and space",
      "A plan for recording, edits, mix, and master"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "r&b recording studio dallas",
      "r&b vocal recording dallas",
      "soul recording studio dallas"
    ],
    "faqs": [
      {
        "question": "Can I record harmonies and backing vocals?",
        "answer": "Yes. The number of singers and vocal parts helps determine the length of the session."
      },
      {
        "question": "Is mixing included in the hourly recording rate?",
        "answer": "Yes. Recording + Mixing is $100 an hour with a two-hour minimum. Ask how much time your song needs. Mastering is separate."
      },
      {
        "question": "Can I book a package for several songs?",
        "answer": "Studio packages combine recording time, mixes, masters and artwork. The $999 package includes five studio hours, three mixes, three masters, a consultation and a photoshoot."
      }
    ],
    "image": "/images/vocal-mic.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "podcasts",
    "name": "Podcast Recording Studio in Dallas",
    "shortName": "Podcasts",
    "category": "creative",
    "oneLiner": "Record a solo show or bring a guest to Deep Ellum for an interview.",
    "hero": "/images/control-room-night.webp",
    "intro": "For a two-person interview, send your topic, how long you want the finished episode to run and a couple of dates. Recording + Mixing starts at $200 for two hours. An edit is a separate request.",
    "body": [
      "Allow time to set headphone levels, try the first question and listen back together. A 45-minute conversation can take longer to record once you include a second pass at the intro or a pause for your guest.",
      "For a business series, send a sample episode and the release schedule. Tell us if you want separate tracks for your editor or a quote for a finished episode.",
      "If someone is joining remotely, ask about the connection and a sound check before you invite them. Confirm any video needs separately."
    ],
    "whatsIncluded": [
      "Hosts and guests, in person or remote",
      "Target episode length and number of episodes",
      "Dates that work for everyone",
      "Separate tracks or an edited episode",
      "Any deadline for the first cut"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "podcast studio dallas",
      "podcast recording dallas",
      "dallas podcast studio rental",
      "professional podcast recording deep ellum"
    ],
    "faqs": [
      {
        "question": "How much does it cost to record a podcast in Dallas?",
        "answer": "At Legacy, Recording + Mixing is $100 an hour with a two-hour minimum. That makes the minimum session $200. A $100 deposit goes toward that total. Ask for an editing quote if you need a finished episode."
      },
      {
        "question": "Where should I send my guest?",
        "answer": "Legacy Music Group is at 2815 Main St, Suite A, in Deep Ellum, Dallas. Share the directions and your confirmed start time with your guest."
      },
      {
        "question": "Can I bring a remote guest or film the interview?",
        "answer": "Check with the studio first. Send the guest location, connection platform and any camera needs. The audio rate does not promise a remote connection or video."
      },
      {
        "question": "Can I book several episodes?",
        "answer": "Send the number of episodes and your release dates. Ask how much time to reserve for setup, recording and breaks between guests."
      }
    ],
    "image": "/images/control-room-night.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "voiceover",
    "name": "Commercial Voiceover in Dallas",
    "shortName": "Commercial voiceover",
    "category": "creative",
    "oneLiner": "Narration, advertising and voice for picture.",
    "hero": "/images/editorial/vocal-booth-door-1280.webp",
    "intro": "Bring the script, any names we need to pronounce and the length of the spot. We record commercial voiceover and narration in the booth.",
    "body": [
      "Mark names, pronunciations, and any lines that must fit a time limit. A reference read helps show the pace and tone you want without asking the engineer to guess.",
      "For client work, agree on who will approve the take. If a director needs to listen remotely, ask about the connection and test plan before the session.",
      "An ad, audiobook, and training film may each need different files. Send the delivery specifications before booking and confirm any editing, pickups, and deadline in the quote."
    ],
    "whatsIncluded": [
      "Final script with pronunciation notes",
      "Timing and tone references",
      "Client approval contact",
      "Required file format and technical specifications",
      "A plan for edits, pickups, and delivery"
    ],
    "startingPrice": "$100/hr · Recording + Mixing",
    "targetQueries": [
      "voiceover studio dallas",
      "voiceover recording dallas",
      "audiobook recording studio dallas",
      "commercial vo recording deep ellum"
    ],
    "faqs": [
      {
        "question": "Can I record an ad or narration at Legacy?",
        "answer": "Yes. For a 30-second spot, send the timed script, alternate endings and any required pauses for music. Let us know who signs off on the final read."
      },
      {
        "question": "Can my client direct the session remotely?",
        "answer": "Send the director’s connection requirements with the booking inquiry. The studio will confirm compatibility before the session."
      },
      {
        "question": "Can you meet my platform’s audio requirements?",
        "answer": "Send the current requirements with your brief. The studio must confirm the recording, editing, and delivery scope before you rely on a deadline or format."
      }
    ],
    "image": "/images/editorial/vocal-booth-door-1280.webp",
    "recommendedEngineerIds": []
  },
  {
    "slug": "artist-development",
    "name": "Artist Development in Dallas",
    "shortName": "Artist Development",
    "category": "creative",
    "oneLiner": "Release planning and music business consultation.",
    "hero": "/images/editorial/lounge-wide-1280.webp",
    "intro": "Use a music business consultation to plan your release budget, artwork and timing.",
    "body": [
      "Music business consultations are available at the studio. Topics can include release planning, budgeting and production.",
      "Bring your music, a short account of what you have released, and the questions you want to cover. Set a budget and a near-term goal before the conversation.",
      "Need artwork, production, or photos as well? Legacy lists those services and packages. Ask for a written scope so you can compare a consultation with a wider project."
    ],
    "whatsIncluded": [
      "Music or demos to discuss",
      "A short release history",
      "Your next goal and available budget",
      "Questions about the business side of the work",
      "An agreed consultation scope"
    ],
    "startingPrice": "$99 consultation",
    "targetQueries": [
      "artist development dallas",
      "music branding dallas",
      "independent artist support dallas",
      "music career development deep ellum"
    ],
    "faqs": [
      {
        "question": "What does an artist development consultation cost?",
        "answer": "Legacy lists a music business consultation at $99. Confirm the duration, topics, and any follow-up work before you book."
      },
      {
        "question": "Does a consultation include management or a record deal?",
        "answer": "The published offer is a consultation. Do not assume management, a record deal, rights terms, or promotion is part of it. Ask the studio for any wider proposal in writing."
      },
      {
        "question": "What should I bring?",
        "answer": "Bring your music, release plans, budget, and a short list of questions. Pick the decisions you most need help making."
      }
    ],
    "image": "/images/editorial/lounge-wide-1280.webp",
    "recommendedEngineerIds": []
  }
]

// =========================================================================
// PRICING (transparent tier card — contrarian play vs hidden-pricing competitors)
// =========================================================================

export interface PricingTier {
  name: string
  price: string
  unit: string
  tagline: string
  features: string[]
  highlighted?: boolean
}

// Real pricing sourced from legacymusicgroup.com 2026-05-07.
export const pricingTiers: PricingTier[] = [
  {
    "name": "Recording + Mixing",
    "price": "$100",
    "unit": "/hour · 2-hour minimum",
    "tagline": "Vocals, voiceovers, podcasts.",
    "features": [
      "Recording and mixing for vocals, voiceovers and podcasts",
      "Two-hour minimum",
      "Discounts begin at five-hour blocks",
      "Confirm room and engineer when booking"
    ]
  },
  {
    "name": "Starter Package",
    "price": "$399",
    "unit": "2 hrs · 1 mix · 1 master · cover art",
    "tagline": "For one single and its cover.",
    "features": [
      "2 hours of studio time",
      "1 song mixed",
      "1 song mastered",
      "Cover art designed",
      "Instagram story"
    ]
  },
  {
    "name": "Pro Package",
    "price": "$999",
    "unit": "5 hrs · 3 mixes · 3 masters · photoshoot",
    "tagline": "For a three-song release with photos.",
    "features": [
      "5 hours of studio time",
      "3 mixes + 3 masters",
      "Cover art + Instagram story",
      "Music business consultation",
      "1-hour photoshoot"
    ],
    "highlighted": true
  },
  {
    "name": "Album Package",
    "price": "$2,900",
    "unit": "10 hrs · 7 mixes · 7 masters · music video",
    "tagline": "For seven songs, cover art and a video.",
    "features": [
      "10 hours of studio time",
      "7 mixes and 7 masters",
      "Cover art, Instagram story and post",
      "Consultation",
      "1-hour photoshoot",
      "1080p music video"
    ]
  }
]

// À la carte services — beyond the packages above.
export interface AlaCarteService {
  name: string
  price: string
  description: string
}

export const alaCarteServices: AlaCarteService[] = [
  {
    "name": "Mixing",
    "price": "$150+",
    "description": "Balance the parts of your song. Ask for a quote based on the tracks and edits."
  },
  {
    "name": "Mastering",
    "price": "$30",
    "description": "Prepare the finished mix for release."
  },
  {
    "name": "Custom Production",
    "price": "$500",
    "description": "One-on-one beat production with a Legacy producer."
  },
  {
    "name": "Freelance Rate, Room A",
    "price": "$55/hour",
    "description": "For freelance engineers. Room access and staffing are confirmed at booking."
  },
  {
    "name": "Freelance Rate, Room B",
    "price": "$45/hour",
    "description": "For freelance engineers. Room access and staffing are confirmed at booking."
  },
  {
    "name": "Major Label Rate",
    "price": "$175/hour",
    "description": "Rate for major-label artists or label-budgeted sessions."
  },
  {
    "name": "Lessons",
    "price": "$100",
    "description": "Recording and production lessons with a pro engineer."
  },
  {
    "name": "Music Business Consultation",
    "price": "$99",
    "description": "Personalized guidance on music business questions."
  },
  {
    "name": "Listening Parties",
    "price": "$125",
    "description": "Lounge-space hosting · 3-hour minimum."
  },
  {
    "name": "Graphic Design",
    "price": "Email for quote",
    "description": "Album covers, song artwork, marketing materials."
  }
]

// =========================================================================
// GEAR (for /gear page — Product schema)
// =========================================================================

export interface GearItem {
  name: string
  brand?: string
  category: 'console' | 'microphone' | 'preamp' | 'compressor' | 'monitor' | 'instrument' | 'software' | 'outboard'
  description?: string
  image?: string
}

// Real gear list sourced from legacymusicgroup.com/equipment 2026-05-07.
export const gearList: GearItem[] = [
  {
    "name": "Neumann U 87",
    "brand": "Neumann",
    "category": "microphone",
    "description": "Listed for the vocal booth."
  },
  {
    "name": "AKG C414",
    "brand": "AKG",
    "category": "microphone",
    "description": "Listed in B Room."
  },
  {
    "name": "Kaotica Eyeball",
    "brand": "Kaotica",
    "category": "microphone",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Avalon 737",
    "brand": "Avalon",
    "category": "preamp",
    "description": "Listed in A Room."
  },
  {
    "name": "Purple Audio Compressor",
    "brand": "Purple Audio",
    "category": "compressor",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "UA Apollo",
    "brand": "Universal Audio",
    "category": "preamp",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "UA Satellite Expansion CPU",
    "brand": "Universal Audio",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Focusrite Scarlett",
    "brand": "Focusrite",
    "category": "preamp",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Stagesnake 16-Input",
    "brand": "Stagesnake",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Focal Duo Monitors",
    "brand": "Focal",
    "category": "monitor",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Adams Studio 10 Monitors",
    "brand": "Adams",
    "category": "monitor",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Presonus Sceptre S6",
    "brand": "Presonus",
    "category": "monitor",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Mackie Thump 12 PA + 18\" Sub",
    "brand": "Mackie",
    "category": "monitor",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Digimax Headphone Amp",
    "brand": "Presonus",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Presonus HP60 Headphone Amp",
    "brand": "Presonus",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Pro Tools",
    "brand": "Avid",
    "category": "software",
    "description": "Confirm the Pro Tools version and plug-ins before bringing a session."
  },
  {
    "name": "Studio One",
    "brand": "Presonus",
    "category": "software",
    "description": "Ask the studio to confirm the DAW and version for your project."
  },
  {
    "name": "Logic Pro X",
    "brand": "Apple",
    "category": "software",
    "description": "Listed among the studio’s recording software."
  },
  {
    "name": "UAD Plugins",
    "brand": "Universal Audio",
    "category": "software",
    "description": "Listed plugin tools; ask about any specific plugin."
  },
  {
    "name": "Waves Bundle",
    "brand": "Waves",
    "category": "software",
    "description": "Listed mixing software; confirm the version your project needs."
  },
  {
    "name": "Slate Digital",
    "brand": "Slate Digital",
    "category": "software",
    "description": "Listed plugin tools; check your session’s needs."
  },
  {
    "name": "C24 Control Surface",
    "brand": "Avid",
    "category": "console",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "iMac 27\"",
    "brand": "Apple",
    "category": "instrument",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Akai MAX 49 MIDI Controller",
    "brand": "Akai",
    "category": "instrument",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Vocal Booth — Floating Ceiling",
    "brand": "Custom",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Two Producer Workstations",
    "brand": "Legacy Music Group",
    "category": "instrument",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  },
  {
    "name": "Prime Acoustics Treatment",
    "brand": "Prime Acoustics",
    "category": "outboard",
    "description": "Part of Legacy’s published equipment list. Confirm availability for your session."
  }
]

// =========================================================================
// NEIGHBORHOODS (for /neighborhoods/[slug] pages)
// =========================================================================

export interface Neighborhood {
  slug: string
  name: string
  fullName: string
  oneLiner: string
  driveTime: string
  intro: string
  body: string[]
  highlights: { label: string; detail: string }[]
  geo?: { latitude: number; longitude: number }
  image?: string
}

export const neighborhoods: Neighborhood[] = [
  {
    "slug": "deep-ellum",
    "name": "Deep Ellum",
    "fullName": "Deep Ellum, Dallas",
    "oneLiner": "Record on Main Street.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "Find us at 2815 Main St, Suite A, in Deep Ellum. If you’re bringing instruments, email ahead about loading in.",
    "body": [
      "Check the start time in your confirmation and share it with anyone joining the session.",
      "Parking near the studio includes meters and paid lots. Check the posted rules where you park and leave time to reach Suite A. Ask the team about entry and loading gear."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ],
    "image": "/images/editorial/control-room-day-1280.webp"
  },
  {
    "slug": "uptown",
    "name": "Uptown Dallas",
    "fullName": "Uptown Dallas",
    "oneLiner": "From Uptown to a session in Deep Ellum.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "From Uptown, head to 2815 Main St, Suite A, in Deep Ellum. Use the studio address below for directions on the day of your session.",
    "body": [
      "An after-work session needs a realistic start time. Check the route from your actual address and allow time for parking and arrival.",
      "Have the beat or session files ready before you leave. Send your goals to the studio so you can discuss the work and available times together."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ]
  },
  {
    "slug": "bishop-arts",
    "name": "Bishop Arts",
    "fullName": "Bishop Arts District, Dallas",
    "oneLiner": "Studio sessions for Oak Cliff artists and producers.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "Recording sessions take place across town from Bishop Arts at 2815 Main St, Suite A, in Deep Ellum.",
    "body": [
      "If a song brings several people into the room, sort out who needs to attend before you book. Share the guest count and any instruments with the studio.",
      "Bring a demo that shows the parts you want to keep and the ones you want to work on. That is more useful than trying to fit the song into a genre label."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ]
  },
  {
    "slug": "plano",
    "name": "Plano",
    "fullName": "Plano, TX",
    "oneLiner": "Recording sessions for musicians and narrators from Plano.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "If you’re coming from Plano, the recording address is 2815 Main St, Suite A, in Dallas. Confirm your session time before making the trip.",
    "body": [
      "Compare the full scope before comparing hourly rates. Does the quote include an engineer, editing, a mix, or just recording time? Ask for the same details from each studio.",
      "Once the session is confirmed, check travel time from your part of Plano. Back up your files and agree on what you will receive, so the trip has a clear purpose."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ]
  },
  {
    "slug": "frisco",
    "name": "Frisco",
    "fullName": "Frisco, TX",
    "oneLiner": "Studio sessions for artists from Frisco.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "Coming from Frisco with a band? Email the lineup and instruments before you book so we can plan setup time. The studio is at 2815 Main St, Suite A, in Deep Ellum.",
    "body": [
      "A longer trip can make it tempting to fit everything into one day. Separate the work you need to record from the mixing and mastering that may follow.",
      "Recording has a two-hour minimum. Discounts start at five-hour blocks. The studio quotes the time needed for the arrangement and personnel."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ]
  },
  {
    "slug": "richardson",
    "name": "Richardson",
    "fullName": "Richardson, TX",
    "oneLiner": "Studio sessions for musicians and producers from Richardson.",
    "driveTime": "Studio in Deep Ellum, Dallas",
    "intro": "Your session is in Deep Ellum at 2815 Main St, Suite A. If several people are coming from Richardson, send everyone the same address and confirmed start time.",
    "body": [
      "For a project made partly at home, ask how to prepare the files. Include the software you used, any plugins the session needs, and a rough mix for reference.",
      "Book around the work you need next: a new vocal, a mix, a master, or a consultation. Check the route and parking before you leave Richardson."
    ],
    "highlights": [
      {
        "label": "Studio address",
        "detail": "2815 Main St, Suite A"
      },
      {
        "label": "City and ZIP",
        "detail": "Dallas, TX 75226"
      },
      {
        "label": "Recording + Mixing",
        "detail": "$100/hour · two-hour minimum"
      },
      {
        "label": "Before you travel",
        "detail": "Confirm the session, entry, and parking"
      }
    ]
  }
]

// =========================================================================
// REVIEWS (placeholder — wire to real Google reviews via API on launch)
// =========================================================================

export interface Review {
  author: string
  body: string
  rating: number
  source: 'Google' | 'Yelp' | 'Direct'
}

// Selected excerpts verified on Legacy's current website. Dates and aggregate totals are intentionally omitted.
export const reviews: Review[] = [
  {
    author: 'Brandon P.',
    body: 'Recorded a few songs here, they have excellent quality and the engineers can really help take the song to the next level.',
    rating: 5,
    source: 'Google',
  },
  {
    author: 'Farhan P.',
    body: 'Their unbelievable customer service, alongside the beautiful studio and excellent equipment, made my experience top-notch.',
    rating: 5,
    source: 'Google',
  },
  {
    author: 'Richard C.',
    body: "The atmosphere gave off a musical vibe that's makes everything flow. The recording process was relaxed and productive.",
    rating: 5,
    source: 'Google',
  },
]

// =========================================================================
// EVENTS (placeholder for /events scaffold)
// =========================================================================

export interface StudioEvent {
  slug: string
  name: string
  startDate: string
  endDate?: string
  description: string
  image?: string
}

// Recurring weekly event sourced from Legacy's Facebook 2026-05-07.
// Started March 30 2026, runs every Monday at TX Tea Room in Deep Ellum.
//
// We compute the next 6 occurrences from today so the events page is always
// fresh without needing manual updates. The series itself is described as a
// single recurring entity in schema (eventSchedule).

/** True if `date` falls within US Central Daylight Time (2nd Sun of March through 1st Sun of November). */
function isCentralDST(date: Date): boolean {
  const year = date.getFullYear()
  const march = new Date(year, 2, 1)
  const dstStart = new Date(year, 2, 8 + ((7 - march.getDay()) % 7))
  const november = new Date(year, 10, 1)
  const dstEnd = new Date(year, 10, 1 + ((7 - november.getDay()) % 7))
  return date >= dstStart && date < dstEnd
}

/**
 * Returns the next `count` Monday Date objects, each fixed at 9:00 PM
 * Central Time (CDT or CST as appropriate). Always anchored to Central
 * regardless of the runtime's timezone — Legacy Live is a Dallas event.
 */
function nextMondaysCentral(count: number, fromDate: Date = new Date()): Date[] {
  const dates: Date[] = []
  const cursor = new Date(fromDate)
  cursor.setHours(0, 0, 0, 0)
  const dayOfWeek = cursor.getDay()
  const daysUntilMonday = (1 - dayOfWeek + 7) % 7 || 7
  cursor.setDate(cursor.getDate() + daysUntilMonday)
  for (let i = 0; i < count; i++) {
    const y = cursor.getFullYear()
    const m = String(cursor.getMonth() + 1).padStart(2, '0')
    const d = String(cursor.getDate()).padStart(2, '0')
    const offset = isCentralDST(cursor) ? '-05:00' : '-06:00'
    dates.push(new Date(`${y}-${m}-${d}T21:00:00${offset}`))
    cursor.setDate(cursor.getDate() + 7)
  }
  return dates
}

export const studioEvents: StudioEvent[] = nextMondaysCentral(6).map((d) => {
  // 2-hour show — ends at 11 PM Central
  const end = new Date(d.getTime() + 2 * 60 * 60 * 1000)
  const slug = `legacy-live-${d.toISOString().slice(0, 10)}`
  return {
    slug,
    name: 'Legacy Live — Weekly Open Mic',
    startDate: d.toISOString(),
    endDate: end.toISOString(),
    description:
      "One mic. One song. Dallas, show us what you got. Legacy Live is our weekly open mic for the Dallas artist community at TX Tea Room in Deep Ellum. Sign-ups at 8:30 PM, show starts at 9:00 PM. One song per artist, limited performance slots. Free event for rappers, singers, musicians, and poets — pull up, perform, and connect. Hosted by Legacy Music Group with sound by Kyle Cannon.",
    image: '/images/editorial/b-room-entry-1280.webp',
  }
})

/**
 * Anchor metadata about Legacy Live as a recurring series — used for the
 * series-level Event card and schema. Each occurrence in `studioEvents` above
 * is a concrete date for the upcoming weeks.
 */
export const legacyLiveSeries = {
  name: 'Legacy Live — Weekly Open Mic',
  tagline: 'One mic. One song. Dallas, show us what you got.',
  description:
    'A weekly open mic for the Dallas artist community. Sign-ups at 8:30 PM, show at 9:00 PM. One song only, limited performance slots. Free event — artists and audience welcome. Rappers, singers, musicians, poets — pull up, perform, and connect.',
  recurrence: 'Every Monday',
  doors: '8:30 PM (sign-ups)',
  start: '9:00 PM',
  cost: 'FREE',
  venue: {
    name: 'TX Tea Room',
    neighborhood: 'Deep Ellum',
    city: 'Dallas',
  },
  hostedBy: 'Legacy Music Group',
  soundBy: 'Kyle Cannon',
  startedDate: '2026-03-30',
}

// =========================================================================
// PRESS MENTIONS (placeholder)
// =========================================================================

export interface PressMention {
  outlet: string
  quote?: string
  url?: string
}

// PLACEHOLDER: replace with real press once we earn coverage.
export const pressMentions: PressMention[] = [
  { outlet: 'Dallas Observer' },
  { outlet: 'D Magazine' },
  { outlet: 'Central Track' },
  { outlet: 'KERA News' },
  { outlet: 'Texas Music Office' },
]

// =========================================================================
// BLOG POSTS (anchor content for SEO)
// =========================================================================

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  category: string
  datePublished: string
  dateModified?: string
  readMins: number
  image: string
  /** Sections rendered as <section> with h2 + body paragraphs */
  sections: { heading: string; paragraphs: string[] }[]
  /** FAQ block at the bottom of the post for FAQPage schema */
  faqs?: FaqEntry[]
  /** Related links (to other site pages) */
  related?: { label: string; href: string }[]
}

export const blogPosts: BlogPost[] = [
  {
    "slug": "recording-studios-in-deep-ellum-guide",
    "title": "Recording in Deep Ellum",
    "excerpt": "Where to go, what to bring and what to ask before booking.",
    "category": "Neighborhood",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/editorial/control-room-day-1280.webp",
    "sections": [
      {
        "heading": "Choosing a studio",
        "paragraphs": [
          "Ask who will engineer your session, whether the room fits your lineup and which parts of the job the quote covers.",
          "For Legacy Music Group, the address is 2815 Main St, Suite A, Dallas, TX 75226. The studio records vocals, bands, voiceovers, and podcasts, and offers mixing and mastering."
        ]
      },
      {
        "heading": "Plan your arrival",
        "paragraphs": [
          "Save the address and studio email. Ask how to enter and where to unload instruments before you set out.",
          "Allow time to park. Read the signs at the meter or paid lot you use; a studio booking does not reserve a parking space."
        ]
      },
      {
        "heading": "Compare your options",
        "paragraphs": [
          "Compare the engineer, room, available time, and full project cost. Listen to work that fits what you are making.",
          "The rate sheet covers studio time and production services. The booking estimate sets out the work for each session."
        ]
      }
    ],
    "faqs": [
      {
        "question": "Where is Legacy in Deep Ellum?",
        "answer": "The studio is at 2815 Main St, Suite A, Dallas, TX 75226."
      },
      {
        "question": "Does a session include parking?",
        "answer": "Do not assume it does. Check posted meter or lot rules and ask the studio about arrival and loading gear."
      }
    ],
    "related": [
      {"label":"Recording a podcast in Deep Ellum","href":"/services/podcasts"},
      {"label": "Plan a first session", "href": "/blog/first-studio-session-dallas"},
      {
        "label": "Inside Legacy: gear, rooms, workflow",
        "href": "/blog/inside-legacy-studio"
      },
      {
        "label": "The Studio (about page)",
        "href": "/studio"
      },
      {
        "label": "Deep Ellum neighborhood page",
        "href": "/neighborhoods/deep-ellum"
      }
    ],
    "dateModified": "2026-10-12"
  },
  {
    "slug": "first-studio-session-dallas",
    "title": "Your First Studio Session in Dallas",
    "excerpt": "What to send your engineer before your first session and what to bring on the day.",
    "category": "Getting Started",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/editorial/vocal-booth-door-1280.webp",
    "sections": [
      {
        "heading": "Pick one clear goal",
        "paragraphs": [
          "Tell the engineer what you want to finish that day. Tracking one lead vocal takes a different setup than recording a three-person interview.",
          "Send a rough version or outline to the studio. List the parts you have and the parts you still need."
        ]
      },
      {
        "heading": "Files to bring",
        "paragraphs": [
          "Bring the latest beat or audio files, lyrics or script, and a reference track. Keep a backup somewhere you can reach. Ask the engineer which format to use.",
          "For a song made in another app, name the app and any plugins. Do not assume every studio can open the original project."
        ]
      },
      {
        "heading": "Leave time for playback",
        "paragraphs": [
          "A session includes setup and listening as well as recording. Tell the engineer what you like and which moments you want to try again.",
          "Before you leave, confirm what files you will get, when to expect them, and how to keep your own backup."
        ]
      },
      {
        "heading": "Know what you are paying for",
        "paragraphs": [
          "Recording + Mixing is $100 an hour with a two-hour minimum. Mastering is separate.",
          "Ask for the whole project quote before booking. Two booked hours do not promise a finished song."
        ]
      }
    ],
    "faqs": [
      {
        "question": "How much is the minimum recording time?",
        "answer": "The two-hour minimum for Recording + Mixing is $200. Additional production is quoted separately."
      },
      {
        "question": "Will I leave with a finished song?",
        "answer": "That depends on the work booked. Allow time for both recording and mixing. Confirm any additional editing and mastering before you book."
      }
    ],
    "related": [
      {"label": "A demo with piano or guitar", "href": "/services/singer-songwriter"},
      {
        "label": "Booking policies",
        "href": "/policies"
      },
      {
        "label": "Pricing",
        "href": "/pricing"
      },
      {
        "label": "Plan your session",
        "href": "/book"
      }
    ],
    "dateModified": "2026-10-12"
  },
  {
    "slug": "rap-recording-dallas",
    "title": "Booking a rap vocal session in Dallas",
    "excerpt": "What to ask about the engineer, vocal parts, session time, and final files.",
    "category": "Hip-Hop",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/iso-booth-mic.webp",
    "sections": [
      {
        "heading": "How does the engineer mix vocals?",
        "paragraphs": [
          "Listen to an engineer’s examples with your own song in mind. Hear how the lead sits against the beat and how the doubles and ad-libs fit.",
          "Credits can start a conversation. Ask who will be in the room for your session and what that person will handle."
        ]
      },
      {
        "heading": "Bring a vocal plan",
        "paragraphs": [
          "Mark the lead, doubles, ad-libs, and guest parts in your lyrics. You can change the plan in the room; having one helps everyone follow the song.",
          "Bring the right version of the beat. Ask your producer about separate audio tracks if the song will need a full mix."
        ]
      },
      {
        "heading": "Compare the whole quote",
        "paragraphs": [
          "An hourly rate, a mix price, and a release package pay for different work. Compare like with like, including edits, revisions, files, and delivery dates.",
          "Recording + Mixing is $100 an hour. Standalone mixing starts at $150 and mastering is $30. Start with the service page, then ask for a quote for your song."
        ]
      }
    ],
    "faqs": [
      {
        "question": "How many songs fit in a session?",
        "answer": "The answer depends on the song parts, takes, and edits. Send demos and priorities so the studio can help you choose time."
      },
      {
        "question": "Who handles rap at Legacy?",
        "answer": "Email the studio with your dates and a demo to ask who is available for your sound."
      }
    ],
    "related": [
      {"label": "Arranging R&B harmonies", "href": "/services/r-and-b"},
      {"label": "Build a custom beat", "href": "/services/music-production"},
      {
        "label": "Rap Recording service page",
        "href": "/services/rap-recording"
      },
      {
        "label": "Pricing breakdown",
        "href": "/pricing"
      },
      {
        "label": "Ask about session availability",
        "href": "/book"
      }
    ],
    "dateModified": "2026-10-12"
  },
  {
    "slug": "mixing-mastering-pricing-dallas",
    "title": "What a mixing or mastering quote covers",
    "excerpt": "A useful quote tells you what work, revisions, and files the price covers.",
    "category": "Mixing & Mastering",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/outboard-rack.webp",
    "sections": [
      {
        "heading": "Two different parts of the job",
        "paragraphs": [
          "Mixing brings the recorded parts together. Mastering works on the final mix for delivery. Ask whether the price covers one or both.",
          "Legacy lists mixing from $150 and mastering at $30. Those are separate published services, not a combined $150 promise."
        ]
      },
      {
        "heading": "Explain the work before asking for a total",
        "paragraphs": [
          "Send a rough mix and a track count. Say whether the project needs timing edits, vocal tuning, clean versions, or instrumentals.",
          "Name a reference track and explain what you hear in it. Clear notes help the engineer understand the result you want."
        ]
      },
      {
        "heading": "Revisions and final files",
        "paragraphs": [
          "Ask how revisions work, which files you receive, and when they are due. Put a real release deadline in the brief before the work is booked.",
          "Some studios charge by the hour; others quote per song or project. The useful comparison is the full scope and total, not just the first number."
        ]
      }
    ],
    "faqs": [
      {
        "question": "Does Legacy bundle mixing and mastering?",
        "answer": "Some published packages include mixes and masters. The standalone menu lists mixing from $150 and mastering at $30; ask which option fits your work."
      },
      {
        "question": "How long will the mix take?",
        "answer": "Confirm a delivery date with the studio after it has seen the project. Do not plan a release around an unconfirmed turnaround."
      }
    ],
    "related": [
      {"label": "Ask for a mixing or mastering quote", "href": "/services/mixing-mastering"},
      {
        "label": "Pricing page",
        "href": "/pricing"
      },
      {
        "label": "Services overview",
        "href": "/services"
      }
    ],
    "dateModified": "2026-10-12"
  },
  {
    "slug": "artist-development-dallas-choosing-studio",
    "title": "Planning your first release",
    "excerpt": "What to ask about budget, artwork and release dates in a music business consultation.",
    "category": "Artist Development",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/editorial/lounge-wide-1280.webp",
    "sections": [
      {
        "heading": "What do you need to decide?",
        "paragraphs": [
          "A finished song can open a new set of questions. What should the next release cost? Which parts can you do yourself? What help do you need?",
          "Write down the decisions you want to make. Bring your music, budget, and any release plans."
        ]
      },
      {
        "heading": "Ask what the work includes",
        "paragraphs": [
          "Artist development can mean different things to different providers. Ask what happens in the meeting and what, if anything, follows it.",
          "If a proposal includes artwork, photos, promotion, or ongoing work, ask for those items and their costs in writing. Do not infer a record deal or management relationship from the name of a service."
        ]
      },
      {
        "heading": "Start at Legacy",
        "paragraphs": [
          "Legacy lists a $99 music business consultation. The studio confirms the scope and availability by email.",
          "Ask about the topics, duration, and next steps before booking. A consultation can help you consider a plan; it cannot promise an audience or a career outcome."
        ]
      }
    ],
    "faqs": [
      {
        "question": "How much is a consultation at Legacy?",
        "answer": "The published music business consultation is $99. Confirm its duration and scope with the studio."
      },
      {
        "question": "Should I book a package or a consultation?",
        "answer": "Start with the work you need. A package lists production items; a consultation is for music business questions. Ask the team if you are unsure which fits."
      }
    ],
    "related": [
      {"label": "Budgeting for the final mix", "href": "/blog/mixing-mastering-pricing-dallas"},
      {
        "label": "Artist Development service",
        "href": "/services/artist-development"
      },
      {
        "label": "Contact us to talk about your project",
        "href": "/contact"
      }
    ],
    "dateModified": "2026-10-12"
  },
  {
    "slug": "inside-legacy-studio",
    "title": "Inside the recording rooms at Legacy",
    "excerpt": "The console in Control Room A, the piano in the B Room and the microphones in the vocal booth.",
    "category": "Studio",
    "datePublished": "2026-05-06",
    "readMins": 3,
    "image": "/images/control-room-a.webp",
    "sections": [
      {
        "heading": "Choose a room",
        "paragraphs": [
          "The B Room has a piano and guitar, the vocal booth is isolated, and we mix in Control Room A. Tell us who is playing and what they’re bringing.",
          "A solo vocal and a band session need different plans. Share the number of people, instruments, and inputs before you arrive."
        ]
      },
      {
        "heading": "Microphones and outboard gear",
        "paragraphs": [
          "The published list includes a Neumann U 87 in the vocal booth, an AKG C414 in B Room, and an Avalon 737 and UA Apollo in A Room.",
          "If your session depends on a specific mic, plugin, or app version, confirm it in advance. A gear list is useful context, not a promise that every item is in every room."
        ]
      },
      {
        "heading": "Sending session files",
        "paragraphs": [
          "Ask how to send your files and what the engineer needs to open them. Include a rough mix and a note about any missing parts.",
          "Before the session ends, agree on the files and delivery date. Keep your own backup rather than treating studio storage as your only copy."
        ]
      }
    ],
    "faqs": [
      {
        "question": "Can I bring a project from another app?",
        "answer": "Tell the studio which app and plugins you used. Ask whether to bring the original project, exported audio tracks, or both."
      },
      {
        "question": "Where can I see the equipment list?",
        "answer": "See the Gear page for the published list, then confirm the tools and room you need for your session."
      }
    ],
    "related": [
      {"label": "Recording a band", "href": "/services/band-recording"},
      {"label": "A booth for audiobook narration", "href": "/services/audiobooks"},
      {
        "label": "See the full gear list",
        "href": "/gear"
      },
      {
        "label": "The Studio (about page)",
        "href": "/studio"
      }
    ],
    "dateModified": "2026-10-12"
  }
]

// =========================================================================
// FAQS (homepage / global FAQ)
// =========================================================================

export interface FaqItem {
  category: string
  question: string
  answer: string
}

export const faqs: FaqItem[] = [
  {
    "category": "Booking",
    "question": "How do I book a session?",
    "answer": "Email mz@legacymusicgroup.com with the type of recording, preferred dates and any reference files. The studio will confirm availability, scope and the booking terms."
  },
  {
    "category": "Pricing",
    "question": "What does recording cost?",
    "answer": "Recording + Mixing is $100 per hour with a two-hour minimum. Standalone mixing starts at $150, and mastering is listed at $30. Ask for the full quote for your project."
  },
  {
    "category": "Sessions",
    "question": "How long does the studio keep my files?",
    "answer": "Unless you arrange otherwise, session files are deleted from the studio drives after 90 days. Bring a backup drive if you need your multitracks."
  },
  {
    "category": "Sessions",
    "question": "What should I bring?",
    "answer": "Bring the current beat or session files, lyrics or script, and a reference for the sound you want. Keep a backup and ask which file format the engineer needs."
  },
  {
    "category": "Sessions",
    "question": "Can I bring a producer or guests?",
    "answer": "Tell the studio who will attend and who will run the session. Review the guest terms and confirm any extra people before you arrive."
  },
  {
    "category": "Booking",
    "question": "What if I need to cancel or move my session?",
    "answer": "Email the studio as soon as possible. Give at least 24 hours’ notice. A $55 rescheduling fee applies to cancellations with less notice."
  },
  {
    "category": "Payment",
    "question": "Is a deposit or full payment required?",
    "answer": "A 50% deposit is required to confirm a booking. The remaining balance is due on the day of the session. Email mz@legacymusicgroup.com to confirm your date and total before paying."
  },
  {
    "category": "Location",
    "question": "Where is the studio?",
    "answer": "Legacy is at 2815 Main St, Suite A, Dallas, TX 75226, in Deep Ellum. All location pages on this site refer to this one studio."
  },
  {
    "category": "Location",
    "question": "Where can I park?",
    "answer": "There are meters and paid lots near the studio. Check the posted rates and hours where you park. Ask the team about entry and loading equipment."
  },
  {
    "category": "Delivery",
    "question": "When will I receive my files?",
    "answer": "Agree on the files, edits, and delivery date before the work begins. Recording, mixing, and mastering are different services; the schedule depends on your project."
  }
]

// =========================================================================
// PRICING (legacy export — kept for backward compatibility)
// =========================================================================

export const pricing = [
  {
    "service": "Recording + Mixing",
    "withEngineer": "$100/hr",
    "withoutEngineer": "2-hour min."
  },
  {
    "service": "Mixing",
    "withEngineer": "$150+",
    "withoutEngineer": "Quote by scope"
  },
  {
    "service": "Mastering",
    "withEngineer": "$30",
    "withoutEngineer": "Confirm scope"
  },
  {
    "service": "Production",
    "withEngineer": "$500",
    "withoutEngineer": "One-on-one"
  },
  {
    "service": "Consultation",
    "withEngineer": "$99",
    "withoutEngineer": "Music business"
  }
]
