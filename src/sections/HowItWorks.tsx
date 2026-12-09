import { useState } from "react";
import { howItWorks } from "../content/site";
import { FxText } from "../components/TextFx";
import { cx } from "../lib/cx";

/** How much wider the open box is than a narrow one (Wilgen's request 2026-12-09). */
const OPEN_GROW = 5;

/**
 * A lighting-desk cue sheet: four numbered cues in one row of narrow boxes, on every screen.
 * The hovered, focused or tapped box widens to 5× the others on a spring and shows its text; it stays open
 * until another one opens. Cue 01 starts open. Every cue's text stays in the page for screen readers.
 */
export function HowItWorks() {
  const [open, setOpen] = useState(0);

  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="border-t border-line"
    >
      <div className="mx-auto max-w-360 px-4 py-24 md:px-6 md:py-32 lg:px-10">
        <FxText effect="led" className="type-label mb-4 text-xs text-ash">
          {howItWorks.eyebrow}
        </FxText>
        <FxText
          as="h2"
          effect="flicker"
          id="how-title"
          className="type-display text-4xl md:text-5xl"
        >
          {howItWorks.title}
        </FxText>

        <ol
          aria-label={howItWorks.title.replace(/\.$/, "")}
          className="mt-14 flex h-80 gap-2 md:h-96 md:gap-3"
        >
          {howItWorks.cues.map((cue, i) => {
            const on = i === open;
            const number = String(i + 1).padStart(2, "0");
            return (
              <li
                key={cue.title}
                tabIndex={0}
                data-open={on}
                onMouseEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                onClick={() => setOpen(i)}
                style={{ flexGrow: on ? OPEN_GROW : 1 }}
                className={cx(
                  // basis 0 and no padding here, so flex-grow alone sets the widths: open = 5 × a narrow box
                  "relative min-w-0 shrink basis-0 cursor-pointer overflow-hidden border",
                  "transition-[flex-grow,background-color,border-color] duration-900 ease-spring motion-reduce:transition-none",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone",
                  on
                    ? "border-signal bg-ink-900"
                    : "border-line hover:border-ash",
                )}
              >
                <div className="absolute inset-0 p-2 md:p-8">
                  <p className="type-label text-xs text-ash">
                    <span className={cx("max-md:sr-only", !on && "sr-only")}>
                      Cue{" "}
                    </span>
                    <span className="type-display mt-1 block text-2xl text-signal-bright tabular-nums md:text-5xl">
                      {number}
                    </span>
                  </p>

                  {/* Narrow box: the title turned sideways, read bottom to top. Screen readers get the h3 below instead. */}
                  <span
                    aria-hidden="true"
                    className={cx(
                      // A long title wraps into a second sideways line, below the number
                      "type-display absolute bottom-2 left-2 max-h-[calc(100%-4.5rem)] rotate-180 text-sm leading-[0.95] [writing-mode:vertical-rl] md:bottom-8 md:left-8 md:max-h-[calc(100%-9.5rem)] md:text-3xl",
                      "transition-opacity duration-300 motion-reduce:transition-none",
                      on ? "opacity-0" : "opacity-100",
                    )}
                  >
                    {cue.title}
                  </span>

                  {/* Open box: the title and text. A fixed width, so the words do not re-wrap while the box grows. */}
                  <div
                    className={cx(
                      "absolute right-3 bottom-3 left-3 w-[min(11rem,calc(100vw-8rem))] md:right-8 md:bottom-8 md:left-8 md:w-80",
                      "transition-opacity duration-300 motion-reduce:transition-none",
                      on ? "opacity-100 delay-150" : "opacity-0",
                    )}
                  >
                    <h3 className="type-display text-2xl md:text-4xl">
                      {cue.title}
                    </h3>
                    <p className="mt-3 text-sm text-ash md:text-base">
                      {cue.text}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
