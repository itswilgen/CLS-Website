# Content

Rule: **never invent business facts.** Anything marked `TODO(content)` must come from Wilgen or CLS.
Defaults chosen by Wilgen on 2026-12-08 are marked **[default]**.

## Business
| Field | Value |
|---|---|
| Name | Cotejar Lights and Sounds |
| Short name | CLS |
| Spelling | "Cotejar" is official (Wilgen, 2026-12-09), the same as on CLS's gear cases and email. The site said "Cotejar" until then. |
| Base | Bindoy, Negros Oriental, Philippines |
| Address | TODO(content) |
| Mobile / SMS | 0961 468 4737 (sent by Wilgen 2026-12-09) |
| Facebook page | facebook.com/clspro30, also the Messenger link `m.me/clspro30` (2026-12-09) |
| Email | mvrkcotejar0417@gmail.com (2026-12-09): the Email button. The booking form sends to the email set in the Web3Forms account. |
| Years in business | TODO(content) |
| Domain | TODO(content). Hosting is Cloudflare Pages (Wilgen's choice 2026-12-08; Vercel's free plan is non-commercial only). |

## Page title and description (search and share previews, 2026-12-09)
- Title: Cotejar Lights and Sounds · Lights and Sound Rental in Bindoy, Negros Oriental
- Description (shortened to 133 characters so Google shows all of it): Lights and sound rental in Bindoy, Negros Oriental: sound systems, stage lights and setup for weddings, fiestas, concerts and events.
- Kept in `src/lib/seo.ts` and `index.html` (a test keeps them the same).

## Service area **[default]**
Bindoy and nearby towns in Negros Oriental, plus "ask us for events further away".
Towns to confirm with CLS: Bindoy, Ayungon, Manjuyod, Tayasan, Jimalalud, Bais City, Guihulngan City.
Travel fee outside Bindoy: TODO(content).

## Services (to confirm which CLS offers)
- [ ] Sound system (speakers, line arrays, subwoofers, mixer)
- [ ] Wireless and wired microphones
- [ ] Lights (moving heads, LED PAR / wash, beams)
- [ ] Effects (smoke or haze, lasers, confetti, CO2)
- [ ] Stage and truss
- [ ] LED wall / screen
- [ ] Generator / power
- [ ] DJ or sound and lights operator
- [ ] Band equipment (backline: amps, drums)

## Gear (real brands and models)
TODO(content). For example: speaker brand and model, mixer, moving heads, LED wall size.

## Events served **[default list]**
Weddings · Fiestas · Concerts · Debuts · Corporate events · School events · Church events

## Packages and prices **[default: names + "starts at ₱___" + quote]**
| Package | For | Includes | Starts at |
|---|---|---|---|
| Basic | Small indoor events, up to 100 guests | TODO(content) | ₱ TODO |
| Standard | Weddings and debuts, up to 300 | TODO(content) | ₱ TODO |
| Pro | Fiestas and big programs, up to 1,000 | TODO(content) | ₱ TODO |
| Concert | Open-air concerts, 1,000+ | TODO(content) | ₱ TODO |

Until the prices are known, the site says "Ask for a quote".

## Booking **[default]**
- The form is sent to the CLS email through a form service (see `SECURITY.md`).
- Messenger, Call and SMS buttons sit next to the form.
- No booking calendar in v1.

## FAQ drafts (TODO(content): CLS confirms each one)
Written with no numbers, prices or promises. Source: `src/content/site.ts` → `faq`.

| Question | Draft answer |
|---|---|
| How early should I book? | As early as you can, especially for weekends, December and fiesta season. Send us your date and we will tell you right away if it is free. |
| Do you travel outside Bindoy? | Yes. We serve towns across Negros Oriental. Tell us your venue so we can plan the trip and include it in your quote. |
| Is an operator included? | Someone from CLS runs the sound and lights during your event, so you can enjoy it. |
| What if there is a brownout? | Ask us about a generator for your event, so the show can keep going. |
| Do you need a deposit? | We explain the payment terms clearly when we send your quote. |
| How long is the setup? | It depends on the size of the setup. We arrive early, so everything is built and tested before your guests come. |

To check with CLS: is an operator really always included? Do they have or rent a generator?

## Language **[default]**
English, with a few Bisaya touches:
- Preloader: `SOUND CHECK · ISA, DUHA… ISA, DUHA.`
- Footer sign-off: TODO(content), something warm in Bisaya, written or checked by a native speaker
- One line in the booking section (optional)

## Site settings **[defaults]**
- One long story page (not several pages)
- Sound toggle: yes, off by default
- Font: a stand-in condensed font until the Overlord files and license arrive

## Testimonials
Only real reviews, with the person's permission (for example from the Facebook page). None in v1 unless CLS provides them.

## Event gallery photos (2026-12-08)
12 real CLS photos from Facebook, in `public/events/` (WebP, GPS and hidden details removed). Originals kept locally in `brand/photos/cls-events/` (not in git, not served).
- Left out: the swimsuit round photo (Wilgen's choice). Blurred: the couple's names on the wedding stage.
- 3 photos carry the FDS photographer mark: "Pageant night", "Grand coronation night", "Hara sa Negros Oriental 2026". Credited as "Photo: FDS".
- TODO(content): town and month for each photo; FDS permission to use their photos; original (bigger) files from CLS and FDS.
