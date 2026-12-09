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
The gear list section was removed on 2026-12-09 (Wilgen's request); the package covers list what each setup
includes. Brands and models are still useful later (for example on the package covers). TODO(content).

## Events served **[default list]**
Weddings · Fiestas · Concerts · Debuts · Corporate events · School events · Church events

## Packages and prices **[from the CLS price list, 2026-12-09]**
Source: 17 price-list posters from CLS. The originals stay local in `brand/price-list/` (gitignored: they show
the owner's TIN, which never goes on the site). The site text lives in `src/content/packages.ts`.

| Group | Packages |
|---|---|
| Small venue (speakers on stands) | Standard 1 ₱10,000 · Standard 2 ₱12,000 · Plus LED 1 ₱21,000 |
| Big venue (line array) | Standard 3 ₱16,000 · Plus LED 2 ₱25,000 · Plus LED 3 ₱30,000 · Premium ₱39,500 · Gold ₱49,500 |
| Indoor stage (truss, covered court) | Package 1 ₱20,000 · Package 3 ₱30,000 · Package 4 ₱40,000 |
| Outdoor stage (truss) | Outdoor 1 ₱40,000 · Outdoor 2 ₱50,000 · Outdoor 3 ₱60,000 |
| Band gear | Band Gears 1 ₱6,000 · Band Gears 2 ₱10,000 · mixer add-ons +₱1,000 / +₱3,000 / +₱7,000 |
| LED wall only (P3) | 24 panels ₱10,000 · 35 ₱14,000 · 40 ₱16,000 · 50 ₱20,000 · 72 ₱30,000 |

Every poster says "Prices may vary due to discounts!", so the site shows that note with the prices.

Still to confirm with CLS (TODO(content)):
- **Package 2** (indoor stage): no poster, so it is not on the site.
- **LED wall sizes** differ between posters for the same panel count (72 panels: 26.24 × 8.2 ft on "LED wall
  only", 20 × 10 ft on Gold; 35 panels: 12 × 8.2 vs 12 × 9; 50 panels: 17 × 8.2 vs 17 × 9; 24 panels:
  10 × 7 vs 7 × 10). The site uses the "LED wall only" sizes.
- **Business name**: the posters say "Cotejar's Lights and Sounds"; the site says "Cotejar Lights and Sounds".
- **Mixer models** for the three band-gear mixer add-ons.
- Moving-head and speaker counts are not written on the posters, so the site lists them without numbers.

## Booking **[default]**
- The form is sent to the CLS email through a form service (see `SECURITY.md`).
- Messenger, Call and SMS buttons sit next to the form.
- No booking calendar in v1.

## FAQ drafts (TODO(content): CLS confirms each one)
Written with no promises; the only numbers are the price-list prices. Source: `src/content/site.ts` → `faq`.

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
