/**
 * Site content. Facts that CLS still has to confirm are marked TODO(content)
 * and listed in docs/CONTENT.md. Never invent business facts here.
 */

export const business = {
  name: 'Cotijar Lights and Sounds',
  short: 'CLS',
  base: 'Bindoy, Negros Oriental',
} as const

/**
 * CLS's contact facts, used by the Messenger, Call, SMS and Email buttons. Public on the site.
 * The Facebook value is the page user name (the part after facebook.com/). A null value keeps its button off.
 */
export const contactFacts: { messengerPage: string | null; mobile: string | null; email: string | null } = {
  messengerPage: 'clspro30', // facebook.com/clspro30 (sent by Wilgen 2026-12-09)
  mobile: '0961 468 4737',
  email: 'mvrkcotejar0417@gmail.com',
}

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
  /** One headline per scroll cue before the title (STORYBOARD 01). */
  cues: ['It starts in the dark.', 'Then we bring the sound.', 'Then the lights.', "Then it's showtime."],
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
  // Why the picker chose its package (src/lib/recommendPackage.ts, a draft rule CLS still confirms).
  reasons: {
    crowd: 'Sound and lights sized for {crowd} guests',
    outdoor: 'One step up, so the sound carries in the open air',
    concert: 'One step up for a full stage show',
    always: 'Setup and sound check before guests arrive',
  },
  draftNote: 'Draft guide. CLS confirms the right package with your quote.',
  sketchNote: 'Illustration. More lights and speakers as the package grows.',
  ask: 'Ask about this package',
  filledNote: 'Filled in from Build your show: {package} package. Check the details, then add your name and number.',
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

/**
 * A real CLS photo, made into public/events/<name>-<width>.webp (cwebp, or /photo-prep in dev).
 * width and height are the original size; widths are the sizes saved.
 */
export type GalleryPhoto = {
  name: string
  alt: string
  width: number
  height: number
  widths: number[]
  month?: string
  /** The photographer, when the photo is not CLS's own (shown as "Photo: …"). */
  credit?: string
}
export type GalleryItem = { title: string; place?: string; photo?: GalleryPhoto }

const sizes = {
  big: [640, 1024, 1600, 2048],
  mid: [640, 1024, 1500],
  small: [640, 960],
}

export const gallery = {
  eyebrow: '06 · Events',
  title: 'Nights we lit up.',
  // Real CLS photos from CLS's Facebook (received 2026-12-08), never AI pictures.
  // Left out: the swimsuit round of Hara sa Negros Oriental (people). Blurred: the couple's names on the wedding LED wall.
  // TODO(content): town and month for each photo; the original files from CLS and the FDS photographer;
  //   FDS's permission to use their photos (credited below).
  items: [
    {
      title: 'Pageant night',
      photo: {
        name: 'pageant-night-pink',
        alt: 'A pageant stage lit pink and purple, with moving-head beams crossing over the runway and LED columns on the truss.',
        width: 2905,
        height: 1443,
        widths: sizes.big,
        credit: 'FDS',
      },
    },
    {
      title: 'Grand coronation night',
      photo: {
        name: 'hara-coronation-blue',
        alt: 'Dancers on stage at the Hara sa Negros Oriental 2026 grand coronation night, under white spotlights in blue haze.',
        width: 1500,
        height: 1000,
        widths: sizes.mid,
        credit: 'FDS',
      },
    },
    {
      title: 'Pageant in the hall',
      photo: {
        name: 'pageant-hall',
        alt: 'A big dark hall with white beams fanning out over the stage and LED screen, and the audience seated in rows.',
        width: 2048,
        height: 1366,
        widths: sizes.big,
      },
    },
    {
      title: 'Night show at the court',
      photo: {
        name: 'covered-court-show',
        alt: 'A covered court bathed in red, with yellow beams crossing above the stage and a crowd watching.',
        width: 960,
        height: 720,
        widths: sizes.small,
      },
    },
    {
      title: 'Wedding reception',
      photo: {
        name: 'wedding-reception',
        alt: 'A wedding stage with a pink LED wall, white flowers, glowing lamps and a white chair for the couple.',
        width: 2048,
        height: 1536,
        widths: sizes.big,
      },
    },
    {
      title: 'Stage in blue',
      photo: {
        name: 'blue-stage',
        alt: 'A stage lit deep blue, with white beams crossing above it and a lit COTEJAR sign in front.',
        width: 2048,
        height: 1107,
        widths: sizes.big,
      },
    },
    {
      title: 'Outdoor stage, before the show',
      photo: {
        name: 'outdoor-stage-setup',
        alt: 'An outdoor stage in daylight, with moving heads and speakers set up in front of bright painted panels.',
        width: 2048,
        height: 1152,
        widths: sizes.big,
      },
    },
    {
      title: 'Hara sa Negros Oriental 2026',
      photo: {
        name: 'hara-coronation-green',
        alt: 'Contestants dancing in a production number on a green-lit stage with tall LED screens, at Hara sa Negros Oriental 2026.',
        width: 1500,
        height: 1000,
        widths: sizes.mid,
        credit: 'FDS',
      },
    },
    {
      title: 'Gala dinner',
      photo: {
        name: 'gala-dinner',
        alt: 'A gala dinner in blue light, with laser lines, glowing ring lamps overhead and guests at round tables.',
        width: 960,
        height: 720,
        widths: sizes.small,
      },
    },
    {
      title: 'Hall setup, ready for doors',
      photo: {
        name: 'hall-setup',
        alt: 'A large hall before the event, with truss towers, speakers, white beams and COTEJAR signs on the stage.',
        width: 2048,
        height: 977,
        widths: sizes.big,
      },
    },
    {
      title: 'Behind the sound',
      photo: {
        name: 'at-the-mixer',
        alt: 'A CLS sound operator at the mixing desk during a night fiesta, with a laptop and cables on the table.',
        width: 960,
        height: 640,
        widths: sizes.small,
      },
    },
    {
      title: 'LED wall and beams',
      photo: {
        name: 'led-wall-room',
        alt: 'An indoor room with a colourful LED wall, a DJ table and white beams from two moving heads.',
        width: 720,
        height: 960,
        widths: [640, 720],
      },
    },
  ] as GalleryItem[],
} as const

/* ---------- 07 · How it works ---------- */

export const howItWorks = {
  eyebrow: '07 · How it works',
  title: 'Four cues to showtime.',
  cues: [
    { title: 'Inquire', text: 'Send the date, the venue and the crowd size.' },
    { title: 'Plan', text: 'CLS suggests the right sound and lights, and sends a quote.' },
    { title: 'Set up and sound check', text: 'The team arrives early, builds and tests everything.' },
    { title: 'Showtime', text: 'An operator runs the sound and lights for your whole event.' },
  ],
} as const

/* ---------- 08 · FAQ and service area ---------- */

export const faq = {
  eyebrow: '08 · Questions',
  title: 'Good to know.',
  // TODO(content): drafts with no numbers or promises. CLS confirms every answer (docs/CONTENT.md).
  items: [
    {
      q: 'How early should I book?',
      a: 'As early as you can, especially for weekends, December and fiesta season. Send us your date and we will tell you right away if it is free.',
    },
    {
      q: 'Do you travel outside Bindoy?',
      a: 'Yes. We serve towns across Negros Oriental. Tell us your venue so we can plan the trip and include it in your quote.',
    },
    {
      q: 'Is an operator included?',
      a: 'Someone from CLS runs the sound and lights during your event, so you can enjoy it.',
    },
    {
      q: 'What if there is a brownout?',
      a: 'Ask us about a generator for your event, so the show can keep going.',
    },
    {
      q: 'Do you need a deposit?',
      a: 'We explain the payment terms clearly when we send your quote.',
    },
    {
      q: 'How long is the setup?',
      a: 'It depends on the size of the setup. We arrive early, so everything is built and tested before your guests come.',
    },
  ],
  townsTitle: 'Where we go',
  // TODO(content): confirm the towns with CLS
  towns: ['Bindoy', 'Ayungon', 'Manjuyod', 'Tayasan', 'Jimalalud', 'Bais City', 'Guihulngan City'],
  townsNote: 'Further away? Ask us.',
} as const

/* ---------- 09 · Book CLS ---------- */

export const booking = {
  eyebrow: '09 · Book CLS',
  title: "Let's light up your event.",
  body: 'Tell us about your event. CLS replies with the right setup and a quote.',
  // The links come from contactFacts (top of this file).
  contacts: [
    { kind: 'messenger', label: 'Messenger' },
    { kind: 'call', label: 'Call' },
    { kind: 'sms', label: 'SMS' },
    { kind: 'email', label: 'Email' },
  ],
  consent: 'I agree that CLS may use my details to reply to this inquiry.',
  notConnected: 'Online booking opens soon. Your inquiry was not sent yet.',
  sending: 'Sending…',
  sent: 'Thank you! Your inquiry was sent. CLS will get back to you on the mobile number you gave.',
  failed: 'Your inquiry was not sent. Check your internet connection and try again.',
  errors: {
    nameShort: 'Please write your name (at least 2 letters).',
    nameLong: 'Please keep your name under 80 characters.',
    mobile: 'Please enter a Philippine mobile number, like 0917 123 4567.',
    eventType: 'Please choose an event type.',
    date: 'Please choose the event date.',
    datePast: 'Please choose a date from today or later.',
    crowd: 'Please choose a crowd size.',
    venue: 'Please write the venue and town.',
    message: 'Please keep the message under 1,000 characters.',
    consent: 'Please agree, so CLS can reply to you.',
  },
  // Privacy notice (RA 10173). TODO(content): CLS confirms how long it keeps inquiries and the contact for requests.
  privacy: {
    title: 'How CLS uses your details',
    points: [
      { label: 'What', text: 'Your name, mobile number and event details from this form.' },
      { label: 'Why', text: 'Only to reply to your inquiry and prepare your quote.' },
      {
        label: 'Who',
        text: 'Only CLS. The form is delivered to CLS by email through a form service (Web3Forms). We never sell or share it.',
      },
      { label: 'How long', text: 'Only as long as CLS needs it for your inquiry and your event.' },
      { label: 'Your rights', text: 'You can ask CLS to show, correct or delete your details at any time.' },
    ],
  },
} as const

export const footer = {
  signOff: `Serving Negros Oriental from Bindoy.`,
  // TODO(content): a Bisaya sign-off written or checked by a native speaker
} as const
