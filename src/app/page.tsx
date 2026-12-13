"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  Flame,
  Gavel,
  Hammer,
  Heart,
  RefreshCw,
  Send,
  Shield,
  Snowflake,
  Sparkles,
  Swords,
} from "lucide-react";
import type { ElfName, TribunalResponse } from "@/types/tribunal";

const RELATIONSHIPS = [
  "Friend",
  "Partner",
  "Parent",
  "Sibling",
  "Coworker",
] as const;

interface InterestPreset {
  label: string;
  interests: string;
}

const INTEREST_PRESETS: InterestPreset[] = [
  {
    label: "Tech & Coffee",
    interests:
      "Specialty pour-over coffee, espresso dialing, mechanical keyboards, and clever everyday desk tech.",
  },
  {
    label: "Cozy Gamer",
    interests:
      "Stardew Valley, cozy indie RPGs, warm desk lighting, herbal tea, and mechanical controller modding.",
  },
  {
    label: "Outdoor Hiker",
    interests:
      "Sunrise alpine trails, ultralight camp cooking, stargazing, topographical maps, and durable field gear.",
  },
  {
    label: "Bookworm",
    interests:
      "Annotated sci-fi and mystery novels, rainy-day reading nooks, fountain pens, and literary trivia.",
  },
];

const NUDGE_EXAMPLES = ["Make it more DIY", "Less clutter", "Extra cozy"];

const LOADING_MESSAGES = [
  "Eitri is firing up the forge...",
  "Algrim is unlocking the memory vaults...",
  "Malekith is plotting chaos...",
  "Santa is checking the budget twice...",
];

function HammerAnvilBadge({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <Hammer className={className} />
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="ml-0.5 h-3.5 w-3.5 fill-current opacity-90"
      >
        <path d="M2 5h10l2-2v4l-2 1v2h1.5v2H2.5v-2H4V8L1.5 6.5 2 5Z" />
      </svg>
    </span>
  );
}

function ShieldHeartBadge({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <Shield className={className} />
      <Heart className="absolute h-2.5 w-2.5 fill-current" />
    </span>
  );
}

function FlameCrownBadge({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <Flame className={className} />
      <Crown className="ml-0.5 h-3.5 w-3.5" />
    </span>
  );
}

interface ElfMeta {
  name: ElfName;
  archetype: "Practical" | "Sentimental" | "Chaotic";
  badgeLabel: string;
  subtitle: string;
  borderClass: string;
  pillClass: string;
  accentTextClass: string;
  chatBgClass: string;
  BadgeIcon: React.ComponentType<{ className?: string }>;
}

const ELF_META: Record<ElfName, ElfMeta> = {
  Eitri: {
    name: "Eitri",
    archetype: "Practical",
    badgeLabel: "Practical • Forge-Smith",
    subtitle: "Nidavellir Master Craftsman",
    borderClass: "border-amber-400/35 hover:border-amber-300/70",
    pillClass: "border-amber-400/40 bg-amber-500/20 text-amber-200",
    accentTextClass: "text-amber-300",
    chatBgClass: "border-amber-400/25 bg-amber-500/[0.08]",
    BadgeIcon: HammerAnvilBadge,
  },
  Algrim: {
    name: "Algrim",
    archetype: "Sentimental",
    badgeLabel: "Sentimental • Guardian",
    subtitle: "Svartalfheim Oathkeeper",
    borderClass: "border-emerald-300/35 hover:border-emerald-300/70",
    pillClass: "border-emerald-300/40 bg-emerald-500/20 text-emerald-200",
    accentTextClass: "text-emerald-200",
    chatBgClass: "border-emerald-300/25 bg-emerald-500/[0.08]",
    BadgeIcon: ShieldHeartBadge,
  },
  Malekith: {
    name: "Malekith",
    archetype: "Chaotic",
    badgeLabel: "Chaotic • Dark Elf Ruler",
    subtitle: "Lord of Dramatic Mischief",
    borderClass: "border-red-400/40 hover:border-red-300/75",
    pillClass: "border-red-400/45 bg-red-600/25 text-red-200",
    accentTextClass: "text-red-300",
    chatBgClass: "border-red-400/30 bg-red-600/[0.09]",
    BadgeIcon: FlameCrownBadge,
  },
};

function formatPrice(value: number): string {
  return Number.isInteger(value)
    ? `$${value.toLocaleString()}`
    : `$${value.toFixed(2)}`;
}

export default function NorthPoleTribunalPage() {
  const [recipient, setRecipient] = useState("");
  const [relationship, setRelationship] = useState<string>("Friend");
  const [interests, setInterests] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [budget, setBudget] = useState<number>(75);
  const [nudgeSanta, setNudgeSanta] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TribunalResponse | null>(null);
  const [deliberationSeq, setDeliberationSeq] = useState(0);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1700);
    return () => clearInterval(interval);
  }, [loading]);

  function handlePresetClick(preset: InterestPreset) {
    setSelectedPreset(preset.label);
    setInterests(preset.interests);
    setError(null);
  }

  function handleBudgetNumberChange(rawValue: string) {
    if (rawValue === "") {
      setBudget(10);
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    setBudget(Math.max(10, Math.min(500, Math.round(parsed))));
  }

  async function runDeliberation(activeNudge?: string) {
    setError(null);

    const trimmedRecipient = recipient.trim();
    const trimmedInterests = interests.trim();
    const trimmedNudge = (activeNudge ?? "").trim();

    if (!trimmedRecipient || trimmedRecipient.length > 60) {
      setError("Please enter a recipient name (1–60 characters).");
      return;
    }
    if (!trimmedInterests || trimmedInterests.length > 300) {
      setError("Please enter their interests (1–300 characters).");
      return;
    }
    if (!Number.isFinite(budget) || budget < 10 || budget > 500) {
      setError("Please choose a budget between $10 and $500.");
      return;
    }

    setLoadingIndex(0);
    setLoading(true);

    try {
      const response = await fetch("/api/deliberate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: trimmedRecipient,
          relationship,
          interests: trimmedInterests,
          budget,
          ...(trimmedNudge ? { nudge: trimmedNudge } : {}),
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          payload && typeof payload.error === "string"
            ? payload.error
            : `Tribunal error (${response.status}). Please try again.`;
        setError(message);
        return;
      }

      setResult(payload as TribunalResponse);
      setDeliberationSeq((seq) => seq + 1);

      requestAnimationFrame(() => {
        stageRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch {
      setError(
        "Could not reach Santa's Workshop. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleInitialSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runDeliberation();
  }

  function handleAskAgain() {
    void runDeliberation(nudgeSanta);
  }

  function handleNudgeSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runDeliberation(nudgeSanta);
  }

  async function handleCopyGiftCard() {
    if (!result) return;
    const { santaVerdict } = result;
    const cardText = [
      `🎄 NORTH POLE TRIBUNAL — OFFICIAL GIFT CARD 🎄`,
      `For: ${recipient.trim()} (${relationship})`,
      `Selected Gift: ${santaVerdict.finalGift}`,
      `Price: ${formatPrice(santaVerdict.estimatedPrice)}`,
      `Champion Elf: ${santaVerdict.winningElf} (${ELF_META[santaVerdict.winningElf].archetype})`,
      `Santa's Verdict: ${santaVerdict.reason}`,
      `"${santaVerdict.santaQuote}" — Santa Claus`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(cardText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <main className="festive-pine-backdrop min-h-screen text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Header */}
        <header className="mb-9 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-amber-200 uppercase shadow-lg backdrop-blur-md">
            <Snowflake className="h-3.5 w-3.5 text-white" />
            Santa&apos;s Workshop Gift Finder
            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
          </div>

          <h1 className="font-display bg-gradient-to-b from-amber-100 via-amber-300 to-[#F59E0B] bg-clip-text text-4xl font-extrabold tracking-wide text-transparent sm:text-5xl lg:text-6xl">
            North Pole Tribunal
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/80 sm:text-base">
            Present your gift case before the winter hearth. Eitri, Algrim, and
            Malekith will pitch rival gifts, trade courtroom barbs, and await{" "}
            <span className="font-semibold text-amber-300">
              Santa&apos;s Official Verdict
            </span>
            .
          </p>
        </header>

        {/* Input Panel (Snow-White Glassmorphism) */}
        <section className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-400/40 bg-[#DC2626]/25 text-red-200">
                <Gavel className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  Petition the Tribunal
                </h2>
                <p className="text-xs text-emerald-100/70">
                  Every pitch stays strictly within your festive budget.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-amber-200/90">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              3 Elves • 3 Roasts • 1 Verdict
            </div>
          </div>

          <form onSubmit={handleInitialSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Recipient Name */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="recipient"
                    className="text-sm font-semibold text-white"
                  >
                    Recipient Name <span className="text-[#DC2626]">*</span>
                  </label>
                  <span className="font-mono text-xs text-emerald-100/60">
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
                  className="w-full rounded-xl border border-white/20 bg-[#07140f]/75 px-4 py-2.5 text-sm text-white placeholder-emerald-100/40 transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25 focus:outline-none"
                />
              </div>

              {/* Relationship Dropdown */}
              <div>
                <label
                  htmlFor="relationship"
                  className="mb-1.5 block text-sm font-semibold text-white"
                >
                  Relationship
                </label>
                <select
                  id="relationship"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-white/20 bg-[#07140f]/85 px-4 py-2.5 text-sm text-white transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25 focus:outline-none"
                >
                  {RELATIONSHIPS.map((rel) => (
                    <option key={rel} value={rel} className="bg-[#0B1D16]">
                      {rel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Interests Input + 4 Quick-Fill Preset Chips */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="interests"
                  className="text-sm font-semibold text-white"
                >
                  Interests &amp; Clues <span className="text-[#DC2626]">*</span>
                </label>
                <span
                  className={`font-mono text-xs ${
                    interests.length >= 280
                      ? "text-[#F59E0B]"
                      : "text-emerald-100/60"
                  }`}
                >
                  {interests.length}/300
                </span>
              </div>

              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-emerald-100/70">
                  Quick-fill presets:
                </span>
                {INTEREST_PRESETS.map((preset) => {
                  const isActive = selectedPreset === preset.label;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={loading}
                      onClick={() => handlePresetClick(preset)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isActive
                          ? "border-[#F59E0B] bg-[#F59E0B]/20 text-amber-200 shadow-sm shadow-[#F59E0B]/20"
                          : "border-white/20 bg-white/10 text-white/90 hover:border-[#F59E0B]/60 hover:bg-white/15"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <textarea
                id="interests"
                rows={3}
                maxLength={300}
                required
                value={interests}
                onChange={(e) => {
                  setInterests(e.target.value);
                  setSelectedPreset(null);
                }}
                placeholder="Tell the elves what lights them up—hobbies, quirks, favorite rituals, or things they hate..."
                className="w-full resize-none rounded-xl border border-white/20 bg-[#07140f]/75 px-4 py-3 text-sm leading-relaxed text-white placeholder-emerald-100/40 transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25 focus:outline-none"
              />
            </div>

            {/* Budget Slider + Number Input ($10–$500) */}
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="budget-slider"
                    className="text-sm font-semibold text-white"
                  >
                    Workshop Budget
                  </label>
                  <p className="text-xs text-emerald-100/65">
                    Slide or type any amount from $10 to $500
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-[#F59E0B]">
                    $
                  </span>
                  <input
                    id="budget-number"
                    aria-label="Budget amount in USD"
                    type="number"
                    min={10}
                    max={500}
                    value={budget}
                    onChange={(e) => handleBudgetNumberChange(e.target.value)}
                    className="w-24 rounded-xl border border-[#F59E0B]/50 bg-[#07140f]/90 px-3 py-1.5 text-right font-mono text-base font-bold text-amber-200 focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25 focus:outline-none"
                  />
                </div>
              </div>

              <input
                id="budget-slider"
                type="range"
                min={10}
                max={500}
                step={5}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="gold-slider w-full"
              />

              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-emerald-100/60">
                <span>$10</span>
                <span>$125</span>
                <span>$250</span>
                <span>$375</span>
                <span>$500</span>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-400/50 bg-[#DC2626]/20 px-4 py-3 text-sm text-red-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>{error}</span>
              </div>
            )}

            {/* Convene Submit Button */}
            <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
              <p className="text-xs text-emerald-100/65">
                Santa enforces strict price discipline on all three realms.
              </p>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] via-red-600 to-[#F59E0B] px-7 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-red-950/50 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Deliberating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Summon the Tribunal
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Fun Cycling Loading State */}
        {loading && (
          <section className="mt-8 rounded-3xl border border-[#F59E0B]/40 bg-white/[0.07] p-7 text-center shadow-xl backdrop-blur-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#F59E0B]/50 bg-[#F59E0B]/15">
              <Snowflake className="h-6 w-6 animate-spin text-amber-200" />
            </div>
            <h3 className="font-display text-lg font-bold text-amber-100">
              The North Pole Court Is Deliberating
            </h3>
            <p className="animate-status-pulse mt-1.5 text-sm font-medium text-emerald-100/90">
              {LOADING_MESSAGES[loadingIndex]}
            </p>
            <div className="mx-auto mt-4 flex max-w-sm gap-2">
              {LOADING_MESSAGES.map((msg, idx) => (
                <div
                  key={msg}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    idx <= loadingIndex
                      ? "bg-gradient-to-r from-[#DC2626] to-[#F59E0B]"
                      : "bg-white/15"
                  }`}
                />
              ))}
            </div>
          </section>
        )}

        {/* The Tribunal Stage */}
        {result && !loading && (
          <div
            key={deliberationSeq}
            ref={stageRef}
            className="mt-10 space-y-10"
          >
            {/* 1. Three Elf Pitch Cards Side-by-Side */}
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    The Tribunal Stage
                  </h2>
                  <p className="text-xs text-emerald-100/70">
                    Three competing proposals for{" "}
                    <span className="font-semibold text-amber-200">
                      {recipient.trim()}
                    </span>{" "}
                    within {formatPrice(budget)}
                  </p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs text-amber-200 backdrop-blur-md">
                  Budget Cap: {formatPrice(budget)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {result.pitches.map((pitch, idx) => {
                  const meta = ELF_META[pitch.elfName];
                  const Icon = meta.BadgeIcon;
                  const isWinner =
                    result.santaVerdict.winningElf === pitch.elfName;

                  return (
                    <article
                      key={pitch.elfName}
                      style={{ animationDelay: `${idx * 100}ms` }}
                      className={`animate-stagger-in flex flex-col justify-between rounded-3xl border bg-white/[0.07] p-6 shadow-xl backdrop-blur-xl transition ${
                        meta.borderClass
                      } ${
                        isWinner
                          ? "ring-2 ring-[#F59E0B] ring-offset-2 ring-offset-[#0B1D16]"
                          : ""
                      }`}
                    >
                      <div>
                        {/* Elf Header + Distinct Badge */}
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${meta.pillClass}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-bold text-white">
                                {pitch.elfName}
                              </h3>
                              <p className="text-xs text-emerald-100/65">
                                {meta.subtitle}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.pillClass}`}
                          >
                            {meta.archetype}
                          </span>
                        </div>

                        {isWinner && (
                          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/60 bg-[#F59E0B]/20 px-3 py-0.5 text-[11px] font-bold tracking-wide text-amber-200 uppercase">
                            <Crown className="h-3 w-3 text-[#F59E0B]" />
                            Winning Pitch
                          </div>
                        )}

                        {/* Gift Pick & Price Tag */}
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <h4
                            className={`text-base leading-snug font-bold ${meta.accentTextClass}`}
                          >
                            {pitch.giftIdea}
                          </h4>
                          <span className="shrink-0 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-sm font-bold text-white">
                            {formatPrice(pitch.estimatedPrice)}
                          </span>
                        </div>

                        {/* Pitch */}
                        <p className="text-sm leading-relaxed text-emerald-50/85">
                          {pitch.pitch}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-3 text-[11px] font-medium text-emerald-100/60">
                        {meta.badgeLabel}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 2. The Cross-Examination Chat Thread */}
            <section className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 shadow-xl backdrop-blur-xl sm:p-8">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-400/40 bg-[#DC2626]/20 text-red-200">
                  <Swords className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    The Cross-Examination
                  </h2>
                  <p className="text-xs text-emerald-100/70">
                    No pitch leaves the workshop unroasted.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {result.debate.map((turn, idx) => {
                  const speakerMeta = ELF_META[turn.speaker];
                  const targetMeta = ELF_META[turn.targetElf];
                  const SpeakerIcon = speakerMeta.BadgeIcon;

                  return (
                    <div
                      key={`${turn.speaker}-${turn.targetElf}-${idx}`}
                      style={{ animationDelay: `${220 + idx * 220}ms` }}
                      className={`animate-stagger-in flex items-start gap-3.5 rounded-2xl border p-4 backdrop-blur-md ${speakerMeta.chatBgClass}`}
                    >
                      <div
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${speakerMeta.pillClass}`}
                      >
                        <SpeakerIcon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-display font-bold text-white">
                            {turn.speaker}
                          </span>
                          <span className="text-emerald-100/55">
                            cross-examines
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${targetMeta.pillClass}`}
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

            {/* 3. Santa's Official Verdict (Gold-Bordered Showcase Card) */}
            <section
              style={{ animationDelay: "550ms" }}
              className="animate-stagger-in relative overflow-hidden rounded-3xl border-2 border-[#F59E0B] bg-gradient-to-br from-[#DC2626]/25 via-white/[0.08] to-[#F59E0B]/15 p-6 shadow-2xl shadow-[#F59E0B]/15 backdrop-blur-xl sm:p-8"
            >
              <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#F59E0B]/15 blur-3xl" />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/60 bg-[#F59E0B]/20 px-3.5 py-1 text-xs font-bold tracking-wider text-amber-200 uppercase">
                    <Crown className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Santa&apos;s Official Verdict
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {result.santaVerdict.finalGift}
                  </h2>
                  <p className="text-sm font-medium text-amber-200/90">
                    Winning Elf:{" "}
                    <span className="font-bold text-white">
                      {result.santaVerdict.winningElf}
                    </span>{" "}
                    ({ELF_META[result.santaVerdict.winningElf].archetype})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-2xl border border-[#F59E0B]/60 bg-[#07140f]/80 px-4 py-2 font-mono text-xl font-extrabold text-[#F59E0B]">
                    {formatPrice(result.santaVerdict.estimatedPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGiftCard}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#F59E0B] hover:bg-[#F59E0B]/25"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-300" />
                        Copied Gift Card!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-amber-200" />
                        Copy Gift Card
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="relative mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-[#07140f]/65 p-4 lg:col-span-2">
                  <h3 className="mb-1.5 text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                    Santa&apos;s Reasoning
                  </h3>
                  <p className="text-sm leading-relaxed text-emerald-50/90">
                    {result.santaVerdict.reason}
                  </p>
                </div>

                <blockquote className="flex flex-col justify-center rounded-2xl border border-red-400/35 bg-[#DC2626]/20 p-4">
                  <span className="mb-1 text-[11px] font-bold tracking-widest text-red-200 uppercase">
                    Decree from the Sleigh
                  </span>
                  <p className="font-display text-sm leading-relaxed text-amber-100 italic">
                    &ldquo;{result.santaVerdict.santaQuote}&rdquo;
                  </p>
                </blockquote>
              </div>
            </section>

            {/* 4. Action Controls: Ask the Elves Again + Nudge Santa */}
            <section className="rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-xl backdrop-blur-xl sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <form
                  onSubmit={handleNudgeSubmit}
                  className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <label
                      htmlFor="nudge-santa"
                      className="mb-1.5 block text-xs font-bold tracking-wider text-amber-200 uppercase"
                    >
                      Nudge Santa
                    </label>
                    <input
                      id="nudge-santa"
                      type="text"
                      maxLength={250}
                      value={nudgeSanta}
                      onChange={(e) => setNudgeSanta(e.target.value)}
                      placeholder='e.g., "Make it more DIY" or "Less clutter"'
                      className="w-full rounded-xl border border-white/20 bg-[#07140f]/80 px-4 py-2.5 text-sm text-white placeholder-emerald-100/40 focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F59E0B]/60 bg-[#F59E0B]/20 px-5 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-[#F59E0B]/30 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4 text-[#F59E0B]" />
                    Nudge &amp; Re-Run
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handleAskAgain}
                  disabled={loading}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-950/50 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4" />
                  Ask the Elves Again
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-emerald-100/60">Try:</span>
                {NUDGE_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setNudgeSanta(example)}
                    className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-emerald-100/80 transition hover:border-[#F59E0B]/50 hover:text-amber-200"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
