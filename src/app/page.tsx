"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  Gavel,
  RefreshCw,
  Sparkles,
  Swords,
} from "lucide-react";
import CharacterCutout, { type CharacterName } from "@/components/CharacterCutout";
import FestiveForestBackdrop from "@/components/FestiveForestBackdrop";
import type { DeliberationResponse, ElfName } from "@/types/tribunal";

const RELATIONSHIPS = [
  "Friend",
  "Partner",
  "Parent",
  "Sibling",
  "Coworker",
] as const;

const LOADING_MESSAGES = [
  "Eitri is firing up the forge...",
  "Algrim is searching the memory vaults...",
  "Malekith is plotting chaos...",
  "Santa is checking the budget twice...",
] as const;

const LOADING_ACTORS: readonly CharacterName[] = [
  "Eitri",
  "Algrim",
  "Malekith",
  "Santa",
];

const ELF_STYLES: Record<
  ElfName,
  {
    archetype: "Practical" | "Sentimental" | "Chaotic";
    badgeClass: string;
    cardAccent: string;
    priceClass: string;
    bubbleClass: string;
  }
> = {
  Eitri: {
    archetype: "Practical",
    badgeClass: "border-amber-400/50 bg-amber-500/20 text-amber-200",
    cardAccent: "text-amber-300",
    priceClass: "border-amber-400/40 bg-amber-500/15 text-amber-200",
    bubbleClass: "border-amber-400/30 bg-[#123326]/90",
  },
  Algrim: {
    archetype: "Sentimental",
    badgeClass: "border-emerald-400/50 bg-emerald-500/20 text-emerald-200",
    cardAccent: "text-emerald-200",
    priceClass: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
    bubbleClass: "border-emerald-400/30 bg-[#123326]/90",
  },
  Malekith: {
    archetype: "Chaotic",
    badgeClass: "border-red-400/50 bg-red-600/25 text-red-200",
    cardAccent: "text-red-300",
    priceClass: "border-red-400/40 bg-red-600/20 text-red-200",
    bubbleClass: "border-red-400/30 bg-[#123326]/90",
  },
};

function formatPrice(amount: number): string {
  return Number.isInteger(amount)
    ? `$${amount.toLocaleString()}`
    : `$${amount.toFixed(2)}`;
}

export default function NorthPoleTribunalPage() {
  const [recipient, setRecipient] = useState("");
  const [relationship, setRelationship] = useState<string>("Friend");
  const [interests, setInterests] = useState("");
  const [budgetInput, setBudgetInput] = useState("75");
  const [suggestion, setSuggestion] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeliberationResponse | null>(null);
  const [activeBudget, setActiveBudget] = useState<number>(75);
  const [deliberationSeq, setDeliberationSeq] = useState(0);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1700);
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function runDeliberation(activeNudge?: string) {
    setError(null);

    const trimmedRecipient = recipient.trim();
    const trimmedInterests = interests.trim();
    const parsedBudget = Number(budgetInput);
    const trimmedNudge = (activeNudge ?? "").trim();

    if (!trimmedRecipient || trimmedRecipient.length > 60) {
      setError("Please enter a recipient name (1–60 characters).");
      return;
    }
    if (!trimmedInterests || trimmedInterests.length > 300) {
      setError("Please enter their interests (1–300 characters).");
      return;
    }
    if (
      !Number.isFinite(parsedBudget) ||
      parsedBudget < 5 ||
      parsedBudget > 10000
    ) {
      setError("Please enter a valid budget between $5 and $10,000.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoadingIndex(0);
    setLoading(true);

    try {
      const response = await fetch("/api/deliberate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          recipient: trimmedRecipient,
          relationship,
          interests: trimmedInterests,
          budget: parsedBudget,
          ...(trimmedNudge ? { nudge: trimmedNudge } : {}),
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (controller.signal.aborted) {
        return;
      }

      if (!response.ok) {
        const errorMessage =
          payload &&
          typeof payload === "object" &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : `Tribunal error (${response.status}). Please try again.`;
        setError(errorMessage);
        return;
      }

      setResult(payload as DeliberationResponse);
      setActiveBudget(parsedBudget);
      setDeliberationSeq((seq) => seq + 1);

      requestAnimationFrame(() => {
        stageRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        "Could not reach Santa's Workshop. Check your connection and try again."
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
        abortControllerRef.current = null;
      }
    }
  }

  function handleInitialSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runDeliberation();
  }

  function handleAskAgainSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runDeliberation(suggestion);
  }

  async function handleCopyGiftCard() {
    if (!result) return;
    const { santaVerdict } = result;
    const cardText = [
      `NORTH POLE TRIBUNAL — OFFICIAL GIFT CARD`,
      `For: ${recipient.trim()} (${relationship})`,
      `Gift: ${santaVerdict.finalGift}`,
      `Price: ${formatPrice(santaVerdict.estimatedPrice)}`,
      `Champion Elf: ${santaVerdict.winningElf} (${ELF_STYLES[santaVerdict.winningElf].archetype})`,
      `Verdict: ${santaVerdict.reason}`,
      `"${santaVerdict.santaQuote}" — Santa Claus`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <main className="forest-gradient-bg relative min-h-screen overflow-hidden px-4 py-8 pb-36 text-slate-100 sm:px-6 sm:py-12 sm:pb-44">
      <FestiveForestBackdrop />

      {/* Center Stage Container */}
      <div className="relative z-10 mx-auto max-w-4xl overflow-hidden rounded-2xl border border-emerald-800/50 bg-[#0B2219]/95 shadow-2xl backdrop-blur-md">
        {/* Diagonal Candy-Cane Header Bar */}
        <div className="candy-cane-bar h-3 w-full" />

        <div className="p-6 sm:p-8 lg:p-10">
          {/* Header */}
          <header className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-500/10 px-4 py-1 text-[11px] font-bold tracking-[0.2em] text-amber-300 uppercase">
              ★ NORTH POLE TRIBUNAL
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Santa&apos;s Workshop Gift Finder
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#8AB8A2] sm:text-base">
              Enter who you&apos;re shopping for, their interests, and your
              budget—three elves will debate gift ideas before Santa picks the
              best match.
            </p>
          </header>

          {/* Input Form */}
          <form onSubmit={handleInitialSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Recipient Name */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="recipient"
                    className="text-xs font-semibold tracking-wider text-emerald-200/90 uppercase"
                  >
                    Recipient Name
                  </label>
                  <span className="font-mono text-[11px] text-emerald-400/70">
                    {recipient.length}/60
                  </span>
                </div>
                <input
                  id="recipient"
                  type="text"
                  maxLength={60}
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="e.g., Clara, Uncle Sam, Marcus"
                  className="w-full rounded-xl border border-emerald-700/50 bg-[#123326] px-4 py-2.5 text-sm text-white placeholder-emerald-400/50 transition focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Relationship Dropdown */}
              <div>
                <label
                  htmlFor="relationship"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-emerald-200/90 uppercase"
                >
                  Relationship
                </label>
                <select
                  id="relationship"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-emerald-700/50 bg-[#123326] px-4 py-2.5 text-sm text-white transition focus:border-amber-400 focus:outline-none"
                >
                  {RELATIONSHIPS.map((rel) => (
                    <option key={rel} value={rel} className="bg-[#0B2219]">
                      {rel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Interests Input */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="interests"
                  className="text-xs font-semibold tracking-wider text-emerald-200/90 uppercase"
                >
                  Interests &amp; Clues
                </label>
                <span className="font-mono text-[11px] text-emerald-400/70">
                  {interests.length}/300
                </span>
              </div>

              <textarea
                id="interests"
                rows={3}
                maxLength={300}
                required
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="What do they love? Hobbies, rituals, favorite shows, or quirks..."
                className="w-full resize-none rounded-xl border border-emerald-700/50 bg-[#123326] px-4 py-3 text-sm leading-relaxed text-white placeholder-emerald-400/50 transition focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-3 text-sm text-red-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>{error}</span>
              </div>
            )}

            {/* Manual Budget Box + Convene the Tribunal Button on Same Row */}
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label
                  htmlFor="budget"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-emerald-200/90 uppercase"
                >
                  Budget ($)
                </label>
                <div className="flex items-center rounded-xl border border-emerald-700/50 bg-[#123326] px-4 py-2.5 transition focus-within:border-amber-400">
                  <span className="mr-2 font-mono text-sm font-bold text-amber-400">
                    $
                  </span>
                  <input
                    id="budget"
                    type="number"
                    min={5}
                    max={10000}
                    step="any"
                    required
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    placeholder="75"
                    className="w-full bg-transparent font-mono text-sm text-white placeholder-emerald-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-400/70 bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:px-7"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Convening...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    Convene the Tribunal
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Loading State */}
          {loading && (
            <div className="mt-8 rounded-2xl border border-amber-400/40 bg-[#123326]/90 p-6 text-center">
              <div className="mb-3 flex justify-center">
                <CharacterCutout
                  character={LOADING_ACTORS[loadingIndex]}
                  size="md"
                  isSpeaking
                />
              </div>
              <p className="animate-status-pulse text-sm font-semibold text-amber-200">
                {LOADING_MESSAGES[loadingIndex]}
              </p>
              <div className="mx-auto mt-4 flex max-w-xs gap-1.5">
                {LOADING_MESSAGES.map((msg, idx) => (
                  <div
                    key={msg}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      idx <= loadingIndex ? "bg-amber-400" : "bg-emerald-900"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Tribunal Stage Results */}
          {result && !loading && (
            <div
              key={deliberationSeq}
              ref={stageRef}
              className="mt-10 space-y-10 border-t border-emerald-800/60 pt-8"
            >
              {/* 1. Elf Pitches (3 Columns) */}
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-white">
                    The Elf Pitches
                  </h2>
                  <span className="rounded-full border border-emerald-700/60 bg-[#123326] px-3 py-1 font-mono text-xs text-amber-300">
                    Cap: {formatPrice(activeBudget)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 pt-10 md:grid-cols-3">
                  {result.pitches.map((pitch, idx) => {
                    const style = ELF_STYLES[pitch.elfName];
                    const isWinner =
                      result.santaVerdict.winningElf === pitch.elfName;

                    return (
                      <article
                        key={pitch.elfName}
                        style={{ animationDelay: `${idx * 100}ms` }}
                        className={`animate-stagger-in relative flex flex-col justify-between rounded-2xl border bg-[#0F2C20]/95 px-5 pt-14 pb-5 shadow-xl ${
                          isWinner
                            ? "border-amber-400 ring-2 ring-amber-400/40"
                            : "border-emerald-800/60"
                        }`}
                      >
                        {/* Overlapping Character Cutout */}
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                          <CharacterCutout
                            character={pitch.elfName}
                            size="md"
                          />
                        </div>

                        <div>
                          <div className="mb-3 flex flex-col items-center text-center">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-display text-lg font-bold text-white">
                                {pitch.elfName}
                              </h3>
                              {isWinner && (
                                <Crown className="h-4 w-4 text-amber-400" />
                              )}
                            </div>
                            <span
                              className={`mt-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${style.badgeClass}`}
                            >
                              {style.archetype}
                            </span>
                          </div>

                          <div className="mb-3 flex items-start justify-between gap-2 border-t border-emerald-800/50 pt-3">
                            <h4
                              className={`text-sm leading-snug font-bold ${style.cardAccent}`}
                            >
                              {pitch.giftIdea}
                            </h4>
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${style.priceClass}`}
                            >
                              {formatPrice(pitch.estimatedPrice)}
                            </span>
                          </div>

                          <p className="text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
                            {pitch.pitch}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* 2. The Cross-Examination */}
              <section className="rounded-2xl border border-emerald-800/60 bg-[#081912]/80 p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2">
                  <Swords className="h-4 w-4 text-red-400" />
                  <h2 className="font-display text-lg font-bold text-white">
                    The Cross-Examination
                  </h2>
                </div>

                <div className="space-y-3.5">
                  {result.debate.map((turn, idx) => {
                    const speakerStyle = ELF_STYLES[turn.speaker];
                    const targetStyle = ELF_STYLES[turn.targetElf];

                    return (
                      <div
                        key={`${turn.speaker}-${turn.targetElf}-${idx}`}
                        style={{ animationDelay: `${220 + idx * 200}ms` }}
                        className={`animate-stagger-in flex items-start gap-3.5 rounded-2xl border p-3.5 sm:p-4 ${speakerStyle.bubbleClass}`}
                      >
                        <CharacterCutout
                          character={turn.speaker}
                          size="sm"
                          isSpeaking
                        />

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="font-display font-bold text-white">
                              {turn.speaker}
                            </span>
                            <span className="text-emerald-300/60">roasts</span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${targetStyle.badgeClass}`}
                            >
                              {turn.targetElf}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-emerald-50/90">
                            &ldquo;{turn.rebuttal}&rdquo;
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 3. Santa's Official Verdict */}
              <section
                style={{ animationDelay: "520ms" }}
                className="animate-stagger-in rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#123326] via-[#0E291F] to-[#1A2D18] p-5 shadow-xl shadow-black/40 sm:p-7"
              >
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                  {/* Santa Cutout + Gavel Accent */}
                  <div className="relative shrink-0">
                    <CharacterCutout
                      character="Santa"
                      size="lg"
                      isSpeaking
                    />
                    <span
                      title="High Arbiter's Gavel"
                      className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-300 bg-[#DC2626] text-white shadow-md"
                    >
                      <Gavel className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/60 bg-amber-500/15 px-3 py-0.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                      <Crown className="h-3.5 w-3.5" />
                      Santa&apos;s Official Verdict
                    </div>

                    <div className="flex flex-col items-center justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <h2 className="font-display text-2xl font-extrabold text-white">
                          {result.santaVerdict.finalGift}
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-amber-200/90">
                          Winner: {result.santaVerdict.winningElf} (
                          {ELF_STYLES[result.santaVerdict.winningElf].archetype})
                        </p>
                      </div>
                      <span className="rounded-full border border-amber-400/60 bg-[#071A13] px-4 py-1 font-mono text-lg font-extrabold text-amber-300">
                        {formatPrice(result.santaVerdict.estimatedPrice)}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-emerald-50/90">
                      {result.santaVerdict.reason}
                    </p>

                    <p className="mt-2.5 text-sm font-medium text-amber-200/90 italic">
                      &ldquo;{result.santaVerdict.santaQuote}&rdquo;
                    </p>

                    <div className="mt-5 flex justify-center sm:justify-start">
                      <button
                        type="button"
                        onClick={handleCopyGiftCard}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-700/60 bg-[#123326] px-4 py-2 text-xs font-semibold text-white transition hover:border-amber-400"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                            Copied Gift Card!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-amber-300" />
                            Copy Gift Card
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Single Re-Run Bar: Optional Suggestion + Ask the Elves Again */}
                <form
                  onSubmit={handleAskAgainSubmit}
                  className="mt-6 flex flex-col gap-3 border-t border-emerald-800/60 pt-5 sm:flex-row sm:items-center"
                >
                  <input
                    id="suggestion"
                    type="text"
                    maxLength={150}
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    placeholder="Enter suggestion"
                    aria-label="Enter suggestion"
                    className="flex-1 rounded-xl border border-emerald-700/50 bg-[#123326] px-4 py-2.5 text-sm text-white placeholder-emerald-400/50 transition focus:border-amber-400 focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Ask the Elves Again
                  </button>
                </form>
              </section>
            </div>
          )}
        </div>

        {/* Minimal Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-800/50 bg-[#081912]/70 px-6 py-4 text-xs text-[#8AB8A2] sm:px-8 lg:px-10">
          <span>North Pole Tribunal • Santa&apos;s Workshop Gift Finder</span>
          <nav aria-label="Footer navigation" className="flex items-center gap-5">
            <Link
              href="/about"
              className="font-medium text-emerald-200/85 transition hover:text-amber-300"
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
