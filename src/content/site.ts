/**
 * Site content. Facts that CLS still has to confirm are marked TODO(content)
 * and listed in docs/CONTENT.md. Never invent business facts here.
 */

export const business = {
  name: 'Cotijar Lights and Sounds',
  short: 'CLS',
  base: 'Bindoy, Negros Oriental',
} as const

export const nav = [
  { label: 'Sound', href: '#sound' },
  { label: 'Lights', href: '#lights' },
  { label: 'Packages', href: '#packages' },
  { label: 'Events', href: '#events' },
  { label: 'FAQ', href: '#faq' },
] as const

export const bookHref = '#book'

export const hero = {
  eyebrow: `Lights and sound rental · ${business.base}`,
  titleTop: 'Cotijar',
  titleBottom: 'Lights and Sounds',
  lead: 'Professional lights and sound for weddings, fiestas, concerts and every night worth remembering. Based in Bindoy, serving Negros Oriental.',
  primary: 'Book CLS',
  secondary: 'See packages',
} as const

export const bass = {
  eyebrow: '02 · Sound',
  title: 'You feel it before you hear it.',
  body: 'Clear vocals for the wedding vows. Heavy bass for the fiesta dance. One sound system, tuned for each venue.',
  // TODO(content): confirm these three with CLS
  facts: [
    { title: 'Line-array sound', text: 'Even sound from the stage to the back of an open-air plaza.' },
    { title: 'Wireless mics', text: 'For programs, speeches, hosts and church services.' },
    { title: 'An operator on site', text: 'Someone from CLS runs the sound for your whole event.' },
  ],
} as const

export type LightPanel = {
  word: string
  wash: 'red' | 'sky' | 'pink' | 'amber'
  gear: string
  line: string
  videoPrompt: string
}

export const lights = {
  eyebrow: '03 · Lights',
  title: 'Four kinds of light. One show.',
  // TODO(content): confirm the gear in each panel with CLS
  panels: [
    { word: 'Move', wash: 'red', gear: 'Moving-head beams', line: 'Lights that follow the music.', videoPrompt: '#2 MOVE' },
    { word: 'Wash', wash: 'sky', gear: 'LED PAR and wash lights', line: 'Fill the whole venue with one mood.', videoPrompt: '#2 WASH' },
    { word: 'Glow', wash: 'pink', gear: 'Uplights, lasers and effects', line: 'Make the photos look unreal.', videoPrompt: '#2 GLOW' },
    { word: 'Spot', wash: 'amber', gear: 'Follow spot and strobes', line: 'Every entrance gets its moment.', videoPrompt: '#2 SPOT' },
  ] satisfies LightPanel[],
} as const

/* ---------- 04 · Build your show ---------- */

export const picker = {
  eyebrow: '04 · Build your show',
  title: 'Tell us the night. We plan the show.',
  body: 'Pick your event, the crowd and the venue. CLS sizes the sound and lights to fit, and sends you a quote.',
  eventTypes: ['Wedding', 'Fiesta', 'Concert', 'Debut', 'Corporate', 'School / Church'],
  crowdSizes: ['Up to 100', 'Up to 300', 'Up to 500', 'Up to 1,000', '1,000+'],
  venues: ['Indoor', 'Outdoor'],
  defaults: { eventType: 'Wedding', crowd: 'Up to 300', venue: 'Indoor' },
  // Phase 3 replaces this with a suggested package (recommendPackage, test-first).
  plan: ['Sound sized for your crowd', 'Lights picked for your venue', 'Setup and sound check before guests arrive'],
} as const

/* ---------- 05 · Gear and rentals ---------- */

export type GearItem = { name: string; use: string; model?: string }
export type GearCategory = { id: string; label: string; items: GearItem[] }

export const gear = {
  eyebrow: '05 · Gear and rentals',
  title: 'The kit behind the show.',
  // TODO(content): confirm every category, item and model with CLS (docs/CONTENT.md).
  categories: [
    {
      id: 'sound',
      label: 'Sound',
      items: [
        { name: 'Line-array speakers', use: 'Even sound across open-air plazas and big halls' },
        { name: 'Subwoofers', use: 'The bass you feel on the dance floor' },
        { name: 'Stage monitors', use: 'So performers and bands hear themselves' },
        { name: 'Digital mixer', use: 'Every mic and instrument, balanced live' },
        { name: 'Wireless microphones', use: 'Hosts, speeches, vows and church services' },
      ],
    },
    {
      id: 'lights',
      label: 'Lights',
      items: [
        { name: 'Moving heads', use: 'Beams and spots that move with the music' },
        { name: 'LED PAR and wash lights', use: 'Colour for the whole stage or room' },
        { name: 'Uplights', use: 'Walls, pillars and trees in your colours' },
        { name: 'Follow spot', use: 'For the entrance, the first dance, the speech' },
        { name: 'Strobes', use: 'Peaks in the music' },
      ],
    },
    {
      id: 'stage',
      label: 'Stage & Truss',
      items: [
        { name: 'Truss towers and spans', use: 'Holds lights and speakers safely over the stage' },
        { name: 'Stage platforms', use: 'For bands, programs and presentations' },
        { name: 'Backdrop frame', use: 'For tarpaulins and event backdrops' },
      ],
    },
    {
      id: 'led',
      label: 'LED Wall',
      items: [
        { name: 'LED screen panels', use: 'Videos, live camera and slides, bright even outdoors' },
        { name: 'Video playback', use: 'Same-day edits, photo slideshows, sponsor loops' },
      ],
    },
    {
      id: 'power',
      label: 'Power',
      items: [
        { name: 'Generator', use: 'The show goes on during a brownout' },
        { name: 'Power distribution', use: 'Safe cabling for every light and speaker' },
      ],
    },
    {
      id: 'effects',
      label: 'Effects',
      items: [
        { name: 'Haze and smoke', use: 'Makes every beam visible' },
        { name: 'Low fog', use: 'The "dancing on clouds" first dance' },
        { name: 'Confetti and CO2', use: 'For the big moment' },
        { name: 'Lasers', use: 'Sharp beams for concerts and parties' },
      ],
    },
  ] satisfies GearCategory[],
  packagesTitle: 'Packages',
  // TODO(content): package contents and "starts at" prices from CLS.
  packages: [
    { name: 'Basic', for: 'Small indoor events, up to 100 guests' },
    { name: 'Standard', for: 'Weddings and debuts, up to 300 guests' },
    { name: 'Pro', for: 'Fiestas and big programs, up to 1,000 guests' },
    { name: 'Concert', for: 'Open-air concerts, 1,000+ guests' },
  ],
} as const

/* ---------- 06 · Events gallery ---------- */

export const gallery = {
  eyebrow: '06 · Events',
  title: 'Nights we lit up.',
  // Real CLS photos only (docs/ASSETS.md). Labels: event type · town · month and year.
  // TODO(content): replace with real photos and their details.
  items: [
    { event: 'Wedding', place: 'Bindoy' },
    { event: 'Town fiesta', place: 'Negros Oriental' },
    { event: 'Concert', place: 'Negros Oriental' },
    { event: 'Debut', place: 'Negros Oriental' },
    { event: 'Corporate night', place: 'Negros Oriental' },
    { event: 'School program', place: 'Negros Oriental' },
    { event: 'Church event', place: 'Negros Oriental' },
    { event: 'Wedding reception', place: 'Negros Oriental' },
  ],
} as const
