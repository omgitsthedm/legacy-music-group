/**
 * Real photographs of Legacy Music Group, 2815 Main St, Suite A, Dallas.
 *
 * Every file comes from the studio's own published material: stills from the
 * two studio videos on the previous website, plus the photographs, team photos
 * and logo published there. The editorial subfolder contains owner-authorized AI-assisted photo retouches of these rooms; source provenance is in scripts/editorial-asset-provenance.json.
 * Alt text describes what is in the frame and nothing more.
 */
export interface StudioImage {
  src: string
  alt: string
  width: number
  height: number
}

const image = (file: string, width: number, height: number, alt: string): StudioImage => ({
  src: `/images/${file}`,
  alt,
  width,
  height,
})

export const studioImages = {
  bRoomViolet: image(
    'b-room-violet.webp', 1600, 900,
    'The B Room at Legacy: a stone wall lit violet and blue, a production desk, a piano and a leather couch.',
  ),
  bRoom: image(
    'b-room.webp', 1600, 1067,
    'The B Room at Legacy: stone wall, studio monitors, production desk, piano and couches.',
  ),
  bRoomDesk: image(
    'b-room-desk.webp', 1600, 900,
    'The B Room production desk and studio monitors against the stone wall, lit blue and violet.',
  ),
  bRoomKeys: image(
    'b-room-keys.webp', 1600, 900,
    'A piano, an acoustic guitar and a studio monitor in the B Room.',
  ),
  controlRoomA: image(
    'control-room-a.webp', 1600, 1066,
    'Control Room A at Legacy: the mixing console and screens, with sunlight coming through the blinds.',
  ),
  controlRoomConsole: image(
    'control-room-console.webp', 1600, 900,
    'The Control Room A console, the engineer’s chair and two session screens.',
  ),
  controlRoomNight: image(
    'control-room-night.webp', 1280, 720,
    'Control Room A with the lights down: console, studio monitors and the window into the next room.',
  ),
  controlRoomDoor: image(
    'editorial/control-room-day-1280.webp', 1280, 853,
    'The mixing desk in Control Room A.',
  ),
  outboardRack: image(
    'outboard-rack.webp', 1600, 900,
    'Outboard gear at the Control Room A desk: a tube channel strip, a compressor and a patchbay.',
  ),
  isoBooth: image(
    'editorial/vocal-booth-door-1280.webp', 1280, 853,
    'The Legacy ISO booth: a red-lit vocal booth with a microphone, seen through its sliding glass door.',
  ),
  isoBoothWide: image(
    'editorial/vocal-booth-door-1280.webp', 1280, 853,
    'The Legacy ISO booth: a red-lit vocal booth with a microphone, seen through its sliding glass door.',
  ),
  isoBoothMic: image(
    'iso-booth-mic.webp', 1600, 900,
    'A microphone and pop filter inside the red-lit ISO booth, with a recording session on screen.',
  ),
  vocalMic: image(
    'vocal-mic.webp', 1280, 720,
    'A studio microphone in its shock mount under violet light.',
  ),
  loungeViolet: image(
    'lounge-violet.webp', 1600, 900,
    'The lounge at Legacy under violet light, with a leather couch and framed plaques on the wall.',
  ),
  loungeMural: image(
    'editorial/lounge-wide-1280.webp', 1280, 853,
    'Leather couches and a table in the studio lounge.',
  ),
  muralHallway: image(
    'editorial/b-room-entry-1280.webp', 1280, 853,
    'The B Room with its production desk, piano and seating.',
  ),
  frontDoor: image(
    'editorial/control-room-day-1280.webp', 1280, 853,
    'Control Room A at Legacy Music Group in Deep Ellum.',
  ),
  portraitsWall: image(
    'portraits-wall.webp', 1600, 900,
    'The hallway at Legacy under pink light: a row of artist portraits on canvas.',
  ),
  loungeDay: image(
    'lounge-day.webp', 1600, 1067,
    'The Legacy lounge: black leather couches, a white lacquer table, paintings and the plaques on the wall.',
  ),
  plaques: image(
    'plaques.webp', 1600, 1067,
    'The plaques on the lounge wall: a platinum record and the Mac Miller “Swimming” award.',
  ),
  plaqueSwimming: image(
    'plaque-swimming.webp', 900, 1125,
    'The framed Mac Miller “Swimming” award on the Legacy lounge wall.',
  ),
  detailFaders: image(
    'detail-faders.webp', 1400, 720,
    'The Avid C24 control surface in Control Room A, faders lit.',
  ),
  ownerRooftop: image(
    'owner-rooftop.webp', 1600, 1067,
    'Matthew Medlock on a Deep Ellum rooftop in a Legacy shirt, the Dallas skyline behind him.',
  ),
  cutMic: image('cut-mic.webp', 1093, 720, 'A studio microphone in its shock mount with a pop filter, lit blue.'),
  cutOutboard: image('cut-outboard.webp', 1400, 773, 'The outboard rack: tube channel strip, compressor and patchbay.'),
  cutPiano: image('cut-piano.webp', 1104, 581, 'The B Room piano and a yellow stool.'),
  cutPlaque: image('cut-plaque.webp', 542, 674, 'The framed Mac Miller “Swimming” award.'),
  cutConsole: image('cut-console.webp', 1600, 892, 'The Avid C24 control surface with the session on screen.'),
  teamMatthew: image('team-matthew.webp', 913, 685, 'Matthew Medlock at the mixing console.'),
  teamRay: image('team-ray.webp', 1190, 892, 'Ray Dallas working at a mixing console.'),
  teamWayne: image('team-wayne.webp', 1190, 892, 'Wayne listening at the console.'),
  teamTerry: image('team-terry.webp', 690, 518, 'Terry in a Legacy cap and shirt, in front of the studio mural.'),
} as const satisfies Record<string, StudioImage>

export const LEGACY_LOGO = {
  src: '/images/legacy-wordmark.webp',
  width: 720,
  height: 283,
} as const

export const DEFAULT_SOCIAL_IMAGE = '/images/og-legacy-studio.jpg'

const bySrc = new Map<string, StudioImage>(Object.values(studioImages).map((entry) => [entry.src, entry]))

/** Look up the real description and intrinsic size for an image path used in page data. */
export const describeImage = (src: string, fallbackAlt: string): StudioImage =>
  bySrc.get(src) ?? { src, alt: fallbackAlt, width: 1600, height: 900 }
