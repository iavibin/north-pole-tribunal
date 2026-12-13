export type ElfArchetype = "Practical" | "Sentimental" | "Chaotic";
export type ElfName = "Eitri" | "Algrim" | "Malekith";

export interface DeliberateRequest {
  recipient: string;
  relationship: string;
  interests: string;
  budget: number;
  nudge?: string;
}

export interface ElfPitch {
  elf: ElfArchetype;
  elfName: ElfName;
  giftIdea: string;
  estimatedPrice: number;
  pitch: string;
}

export interface DebateTurn {
  speaker: ElfName;
  targetElf: ElfName;
  rebuttal: string;
}

export interface SantaVerdict {
  winningElf: ElfName;
  finalGift: string;
  estimatedPrice: number;
  reason: string;
  santaQuote: string;
}

export interface DeliberationResponse {
  pitches: ElfPitch[];
  debate: DebateTurn[];
  santaVerdict: SantaVerdict;
}
