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
