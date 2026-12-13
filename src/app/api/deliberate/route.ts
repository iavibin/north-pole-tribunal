import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { NextResponse } from "next/server";
import type {
  DebateTurn,
  DeliberateRequest,
  ElfArchetype,
  ElfName,
  ElfPitch,
  TribunalResponse,
} from "@/types/tribunal";

const ELF_ARCHETYPE_MAP: Record<ElfName, ElfArchetype> = {
  Eitri: "Practical",
  Algrim: "Sentimental",
  Malekith: "Chaotic",
};

const VALID_ELVES: readonly ElfName[] = ["Eitri", "Algrim", "Malekith"];

const SYSTEM_INSTRUCTION = `You are the presiding narrative engine of the "North Pole Tribunal" at Santa's Workshop.
Three mythic Marvel-inspired elf counselors deliberate before Santa Claus to recommend the ultimate gift for a mortal recipient.

You MUST faithfully embody these exact three elf personas:
1. Eitri (Practical): Master forge-smith of Nidavellir; pitches ultra-useful, durable, well-engineered gifts. Speaks with gruff craftsman pride, obsessed with build quality, longevity, precision, and real-world utility.
2. Algrim (Sentimental): Fiercely devoted Svartalfheim guardian; pitches deeply personal, heartfelt, memory-driven gifts. Speaks with solemn warmth, loyalty, and poetic devotion to shared bonds and lasting meaning.
3. Malekith (Chaotic): Unhinged Dark Elf ruler; pitches wildly unexpected, dramatic, boundary-pushing gifts that still fit the budget. Speaks with theatrical arrogance, mischief, and flair for unforgettable spectacle—yet every gift he pitches MUST be genuinely purchasable/doable within the exact budget.

Rules for the Tribunal output:
- Produce exactly 3 pitches: one from Eitri ("Practical"), one from Algrim ("Sentimental"), and one from Malekith ("Chaotic").
- Every single gift's estimatedPrice MUST be strictly less than or equal to the user's budget (and at least $1). Never exceed the budget, even for Malekith.
- Tailor every gift specifically to the recipient's interests, relationship, and any optional nudge. Avoid generic filler gifts.
- Produce exactly 3 debate turns where each elf delivers a witty, in-character 1–2 sentence roast of another elf's proposed gift (speaker MUST NOT equal targetElf).
- Santa Claus then delivers santaVerdict: picking the winningElf ("Eitri", "Algrim", or "Malekith"), naming the finalGift (matching or refining the winning elf's pitch), stating its estimatedPrice (strictly within budget), explaining the reason, and delivering a memorable, jovial yet judicial santaQuote.`;

function buildResponseSchema(budget: number): Schema {
  const maxPrice = Math.floor(budget * 100) / 100;

  return {
    type: Type.OBJECT,
    required: ["pitches", "debate", "santaVerdict"],
    propertyOrdering: ["pitches", "debate", "santaVerdict"],
    properties: {
      pitches: {
        type: Type.ARRAY,
        description:
          "Exactly 3 gift pitches, one each from Eitri (Practical), Algrim (Sentimental), and Malekith (Chaotic).",
        minItems: "3",
        maxItems: "3",
        items: {
          type: Type.OBJECT,
          required: [
            "elf",
            "elfName",
            "giftIdea",
            "estimatedPrice",
            "pitch",
          ],
          propertyOrdering: [
            "elf",
            "elfName",
            "giftIdea",
            "estimatedPrice",
            "pitch",
          ],
          properties: {
            elf: {
              type: Type.STRING,
              enum: ["Practical", "Sentimental", "Chaotic"],
            },
            elfName: {
              type: Type.STRING,
              enum: ["Eitri", "Algrim", "Malekith"],
            },
            giftIdea: {
              type: Type.STRING,
              description: "Specific, concrete gift title.",
            },
            estimatedPrice: {
              type: Type.NUMBER,
              description: `Estimated USD price strictly between 1 and ${maxPrice}.`,
              minimum: 1,
              maximum: maxPrice,
            },
            pitch: {
              type: Type.STRING,
              description:
                "2-4 sentence in-character pitch explaining why this gift wins.",
            },
          },
        },
      },
      debate: {
        type: Type.ARRAY,
        description:
          "Exactly 3 witty in-character 1-2 sentence rebuttals, one per elf roasting a different elf's gift.",
        minItems: "3",
        maxItems: "3",
        items: {
          type: Type.OBJECT,
          required: ["speaker", "targetElf", "rebuttal"],
          propertyOrdering: ["speaker", "targetElf", "rebuttal"],
          properties: {
            speaker: {
              type: Type.STRING,
              enum: ["Eitri", "Algrim", "Malekith"],
            },
            targetElf: {
              type: Type.STRING,
              enum: ["Eitri", "Algrim", "Malekith"],
            },
            rebuttal: {
              type: Type.STRING,
              description:
                "Witty, in-character 1-2 sentence roast of targetElf's proposed gift.",
            },
          },
        },
      },
      santaVerdict: {
        type: Type.OBJECT,
        required: [
          "winningElf",
          "finalGift",
          "estimatedPrice",
          "reason",
          "santaQuote",
        ],
        propertyOrdering: [
          "winningElf",
          "finalGift",
          "estimatedPrice",
          "reason",
          "santaQuote",
        ],
        properties: {
          winningElf: {
            type: Type.STRING,
            enum: ["Eitri", "Algrim", "Malekith"],
          },
          finalGift: {
            type: Type.STRING,
            description: "The final chosen gift.",
          },
          estimatedPrice: {
            type: Type.NUMBER,
            description: `Final gift USD price strictly between 1 and ${maxPrice}.`,
            minimum: 1,
            maximum: maxPrice,
          },
          reason: {
            type: Type.STRING,
            description:
              "2-3 sentences explaining why Santa crowned this gift and elf.",
          },
          santaQuote: {
            type: Type.STRING,
            description:
              "A punchy, theatrical one-liner decree from Santa Claus.",
          },
        },
      },
    },
  };
}

function validateInput(
  raw: unknown
): { ok: true; data: DeliberateRequest } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const body = raw as Record<string, unknown>;

  if (typeof body.recipient !== "string") {
    return { ok: false, error: "Recipient must be a string." };
  }
  const recipient = body.recipient.trim();
  if (recipient.length === 0) {
    return { ok: false, error: "Recipient cannot be empty." };
  }
  if (recipient.length > 60) {
    return {
      ok: false,
      error: "Recipient must be 60 characters or fewer.",
    };
  }

  if (typeof body.relationship !== "string") {
    return { ok: false, error: "Relationship must be a string." };
  }
  const relationship = body.relationship.trim();
  if (relationship.length > 80) {
    return {
      ok: false,
      error: "Relationship must be 80 characters or fewer.",
    };
  }

  if (typeof body.interests !== "string") {
    return { ok: false, error: "Interests must be a string." };
  }
  const interests = body.interests.trim();
  if (interests.length === 0) {
    return { ok: false, error: "Interests cannot be empty." };
  }
  if (interests.length > 300) {
    return {
      ok: false,
      error: "Interests must be 300 characters or fewer.",
    };
  }

  if (
    typeof body.budget !== "number" ||
    !Number.isFinite(body.budget) ||
    body.budget < 5 ||
    body.budget > 10000
  ) {
    return {
      ok: false,
      error: "Budget must be a number between 5 and 10000.",
    };
  }

  let nudge: string | undefined;
  if (body.nudge !== undefined && body.nudge !== null) {
    if (typeof body.nudge !== "string") {
      return { ok: false, error: "Nudge must be a string when provided." };
    }
    const trimmedNudge = body.nudge.trim();
    if (trimmedNudge.length > 250) {
      return { ok: false, error: "Nudge must be 250 characters or fewer." };
    }
    if (trimmedNudge.length > 0) {
      nudge = trimmedNudge;
    }
  }

  return {
    ok: true,
    data: {
      recipient,
      relationship: relationship || "Loved One",
      interests,
      budget: Math.round(body.budget * 100) / 100,
      nudge,
    },
  };
}

function clampPrice(price: number, budget: number): number {
  const rounded = Math.round(price * 100) / 100;
  if (!Number.isFinite(rounded) || rounded < 1) {
    return Math.min(5, budget);
  }
  return Math.min(rounded, budget);
}

function normalizeTribunalResponse(
  parsed: unknown,
  budget: number
): TribunalResponse | null {
  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const candidate = parsed as Partial<TribunalResponse>;
  if (
    !Array.isArray(candidate.pitches) ||
    candidate.pitches.length !== 3 ||
    !Array.isArray(candidate.debate) ||
    candidate.debate.length !== 3 ||
    !candidate.santaVerdict ||
    typeof candidate.santaVerdict !== "object"
  ) {
    return null;
  }

  const pitches: ElfPitch[] = [];
  for (const item of candidate.pitches) {
    if (!item || typeof item !== "object") return null;
    if (
      !VALID_ELVES.includes(item.elfName as ElfName) ||
      typeof item.giftIdea !== "string" ||
      typeof item.pitch !== "string" ||
      typeof item.estimatedPrice !== "number"
    ) {
      return null;
    }
    const elfName = item.elfName as ElfName;
    pitches.push({
      elf: ELF_ARCHETYPE_MAP[elfName],
      elfName,
      giftIdea: item.giftIdea.trim(),
      estimatedPrice: clampPrice(item.estimatedPrice, budget),
      pitch: item.pitch.trim(),
    });
  }

  // Ensure canonical order Eitri, Algrim, Malekith if all three are present
  const orderedPitches: ElfPitch[] = [];
  for (const name of VALID_ELVES) {
    const match = pitches.find((p) => p.elfName === name);
    if (!match) return null;
    orderedPitches.push(match);
  }

  const debate: DebateTurn[] = [];
  for (const turn of candidate.debate) {
    if (!turn || typeof turn !== "object") return null;
    if (
      !VALID_ELVES.includes(turn.speaker as ElfName) ||
      !VALID_ELVES.includes(turn.targetElf as ElfName) ||
      typeof turn.rebuttal !== "string"
    ) {
      return null;
    }
    debate.push({
      speaker: turn.speaker as ElfName,
      targetElf: turn.targetElf as ElfName,
      rebuttal: turn.rebuttal.trim(),
    });
  }

  const verdict = candidate.santaVerdict;
  if (
    !VALID_ELVES.includes(verdict.winningElf as ElfName) ||
    typeof verdict.finalGift !== "string" ||
    typeof verdict.estimatedPrice !== "number" ||
    typeof verdict.reason !== "string" ||
    typeof verdict.santaQuote !== "string"
  ) {
    return null;
  }

  return {
    pitches: orderedPitches,
    debate,
    santaVerdict: {
      winningElf: verdict.winningElf as ElfName,
      finalGift: verdict.finalGift.trim(),
      estimatedPrice: clampPrice(verdict.estimatedPrice, budget),
      reason: verdict.reason.trim(),
      santaQuote: verdict.santaQuote.trim(),
    },
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateInput(rawBody);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Tribunal chambers are sealed: GEMINI_API_KEY is not configured on the server.",
      },
      { status: 500 }
    );
  }

  const { recipient, relationship, interests, budget, nudge } = validation.data;

  const userPrompt = [
    `Convene the North Pole Tribunal for this gift petition:`,
    `- Recipient: ${recipient}`,
    `- Relationship: ${relationship}`,
    `- Interests & Clues: ${interests}`,
    `- Strict Maximum Budget: $${budget} USD (ALL estimated prices MUST be <= $${budget})`,
    nudge ? `- Special Tribunal Nudge from Petitioner: ${nudge}` : null,
    ``,
    `Deliver the 3 elf pitches (Eitri, Algrim, Malekith), their 3-way courtroom debate roasts, and Santa's binding verdict.`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: buildResponseSchema(budget),
        temperature: 0.9,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "The Tribunal returned an empty deliberation." },
        { status: 500 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse the Tribunal's verdict format." },
        { status: 500 }
      );
    }

    const normalized = normalizeTribunalResponse(parsed, budget);
    if (!normalized) {
      return NextResponse.json(
        {
          error:
            "The Tribunal's deliberation was incomplete. Please try convening again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(normalized, { status: 200 });
  } catch (err: unknown) {
    // Log only high-level message on server without exposing keys or full stack to client
    const message =
      err instanceof Error ? err.message : "Unknown upstream error";
    console.error("[NorthPoleTribunal] Deliberation error:", message);

    return NextResponse.json(
      {
        error:
          "The North Pole Tribunal encountered an unexpected disruption while deliberating. Please try again.",
      },
      { status: 500 }
    );
  }
}

