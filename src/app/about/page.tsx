import Link from "next/link";
import FestiveForestBackdrop from "@/components/FestiveForestBackdrop";
import CharacterCutout from "@/components/CharacterCutout";

export default function AboutPage() {
  return (
    <main className="forest-gradient-bg relative min-h-screen overflow-hidden px-4 py-8 pb-36 text-slate-100 sm:px-6 sm:py-12 sm:pb-44">
      <FestiveForestBackdrop />

      <div className="relative z-10 mx-auto max-w-4xl overflow-hidden rounded-2xl border border-emerald-800/50 bg-[#0B2219]/95 shadow-2xl backdrop-blur-md">
        <div className="candy-cane-bar h-3 w-full" />

        <div className="p-6 sm:p-8 lg:p-10">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-700/60 bg-[#123326] px-4 py-1.5 text-xs font-semibold text-emerald-100 transition hover:border-amber-400 hover:text-amber-200"
            >
              ← Back to Tribunal
            </Link>
          </div>

          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-500/10 px-4 py-1 text-[11px] font-bold tracking-[0.2em] text-amber-300 uppercase">
              ★ ABOUT THE TRIBUNAL
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              How North Pole Tribunal Works
            </h1>
            <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#8AB8A2] sm:text-base">
              North Pole Tribunal uses AI to simulate three distinct
              gift-giving perspectives—practical, sentimental, and chaotic—so
              you can find thoughtful, budget-conscious gifts in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-800/60 bg-[#123326]/80 p-5 text-center">
              <div className="mb-3 flex justify-center">
                <CharacterCutout character="Eitri" size="md" />
              </div>
              <h2 className="font-display text-base font-bold text-amber-300">
                Eitri • Practical
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                Focuses on craftsmanship, everyday utility, durability, and
                items that earn their keep long after the holidays.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-800/60 bg-[#123326]/80 p-5 text-center">
              <div className="mb-3 flex justify-center">
                <CharacterCutout character="Algrim" size="md" />
              </div>
              <h2 className="font-display text-base font-bold text-emerald-200">
                Algrim • Sentimental
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                Champions heartfelt, personal, memory-driven gifts tailored to
                shared moments and emotional meaning.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-800/60 bg-[#123326]/80 p-5 text-center">
              <div className="mb-3 flex justify-center">
                <CharacterCutout character="Malekith" size="md" />
              </div>
              <h2 className="font-display text-base font-bold text-red-300">
                Malekith • Chaotic
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                Pitches bold, unexpected, conversation-starting surprises that
                still obey your strict budget limit.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-400/50 bg-[#123326]/70 p-5 text-sm leading-relaxed text-emerald-100/85">
            After the three elves present their pitches and trade short
            cross-examination rebuttals, Santa Claus weighs the arguments and
            delivers a final recommendation tailored to your recipient,
            interests, and budget.
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-800/50 bg-[#081912]/70 px-6 py-4 text-xs text-[#8AB8A2] sm:px-8 lg:px-10">
          <span>North Pole Tribunal • Santa&apos;s Workshop Gift Finder</span>
          <nav aria-label="Footer navigation" className="flex items-center gap-5">
            <Link
              href="/about"
              className="font-semibold text-amber-300 transition hover:text-amber-200"
            >
              About
            </Link>
            <Link
              href="/terms"
              className="font-medium text-emerald-200/85 transition hover:text-amber-300"
            >
              Terms &amp; Conditions
            </Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
