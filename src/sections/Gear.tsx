import { gear } from '../content/site'
import { PRICE_NOTE, packageGroups } from '../content/packages'
import { Tabs } from '../components/Tabs'
import { FxText } from '../components/TextFx'
import { PackageCoverflow } from '../components/PackageCoverflow'

/** 05 · Packages: the CLS packages by group, each group a coverflow of cards with stage drawings (the file keeps its old name). */
export function Gear() {
  return (
    <section id="gear" aria-labelledby="gear-title" className="border-t border-line">
      <div className="mx-auto max-w-360 px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <FxText effect="led" className="type-label mb-4 text-xs text-ash">{gear.eyebrow}</FxText>
        <FxText as="h2" effect="flicker" id="gear-title" className="type-display text-4xl md:text-5xl">
          {gear.title}
        </FxText>
        <p className="mt-6 max-w-[52ch] text-lg text-ash">{gear.packagesIntro}</p>
        <div className="mt-10">
          {/* One group at a time, never all (Wilgen's request 2026-12-09); the tab row is centered over the cards */}
          <Tabs label="Package groups" idPrefix="packages" items={packageGroups} className="justify-center" panelClassName="mt-8 md:mt-10">
            {(group) => <PackageCoverflow key={group.id} group={group} />}
          </Tabs>
        </div>
        <p className="mt-6 text-sm text-ash">{PRICE_NOTE} Your quote from CLS has the final price.</p>
      </div>
    </section>
  )
}
