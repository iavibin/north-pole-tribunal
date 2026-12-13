"use client";

import Image from "next/image";

export type CharacterName = "Eitri" | "Algrim" | "Malekith" | "Santa";
export type CutoutSize = "sm" | "md" | "lg";

interface CharacterCutoutProps {
  character: CharacterName;
  size?: CutoutSize;
  isSpeaking?: boolean;
  className?: string;
}

const CHARACTER_IMAGES: Record<CharacterName, { src: string; alt: string }> = {
  Eitri: {
    src: "/eitri.png",
    alt: "Eitri the Practical forge-smith elf",
  },
  Algrim: {
    src: "/algrim.png",
    alt: "Algrim the Sentimental guardian elf",
  },
  Malekith: {
    src: "/malekith.png",
    alt: "Malekith the Chaotic Dark Elf ruler",
  },
  Santa: {
    src: "/santa.png",
    alt: "Santa Claus holding his gavel",
  },
};

const SIZE_MAP: Record<CutoutSize, { boxClass: string; px: number }> = {
  sm: { boxClass: "h-12 w-12", px: 48 },
  md: { boxClass: "h-20 w-20", px: 80 },
  lg: { boxClass: "h-28 w-28", px: 112 },
};

export default function CharacterCutout({
  character,
  size = "md",
  isSpeaking = false,
  className = "",
}: CharacterCutoutProps) {
  const { src, alt } = CHARACTER_IMAGES[character];
  const { boxClass, px } = SIZE_MAP[size];

  return (
    <div
      className={`bg-[#F8FAFC] rounded-full border-2 border-amber-400/70 shadow-lg overflow-hidden p-1.5 flex items-center justify-center shrink-0 select-none ${boxClass} ${
        isSpeaking ? "animate-speak-bounce" : "animate-float"
      } ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={px}
        height={px}
        className="h-full w-full object-contain"
        priority={character === "Santa" || size === "lg"}
      />
    </div>
  );
}
