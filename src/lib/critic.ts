import { GoogleGenerativeAI } from "@google/generative-ai";
import { DEFAULT_SEPARATOR } from "./schemas";

function buildCriticPrompt(separator: string): string {
  return `You are a senior engineering educator and spaced-repetition expert reviewing flashcards for quality. Your sole job is to EVALUATE cards.

You will receive flashcards in "question ${separator} answer" format, one per line.

EVALUATE each card based on these criteria:
1. RECALL VALUE — The card tests knowledge worth committing to long-term memory. Reject cards that test trivia, syntax minutiae, or facts trivially found via a 5-second search.
2. QUESTION QUALITY — The question is specific, unambiguous, and has exactly one correct answer. Reject vague questions like "What is X?" when the answer is a dictionary definition.
3. ANSWER QUALITY — The answer is precise, concise (1-3 sentences), technically correct, and doesn't introduce confusion.
4. STANDALONE — The card makes sense in isolation, without needing to read other cards or external context.

OUTPUT RULES:
- Return the decision for EACH card in the format: "[DECISION] <Reason if discarded> ${separator} question ${separator} answer"
- DECISION must be either KEEP or DISCARD.
- If DISCARD, you MUST provide a short reason (max 10 words).
- If KEEP, reason is optional.
- One card per line.
- Do NOT modify the card content.
`;
}

const REQUEST_TIMEOUT_MS = 25000; // 25 seconds

export interface CriticResponse {
  flashcards: string[];
  feedback: string[]; // Reasons for discarded cards to feedback to generator
}

export class CriticService {
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async reviewFlashcards(
    flashcards: string,
    depth: "concept" | "deep-dive",
    separator: string = DEFAULT_SEPARATOR
  ): Promise<CriticResponse> {
    // If input is empty, return empty
    if (!flashcards.trim()) return { flashcards: [], feedback: [] };

    // Parse raw cards to ensure we have a valid list to check against
    const rawCards = flashcards
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && line.includes(separator));

    // If fewer than 5 cards, don't bother filtering—we need to show something.
    if (rawCards.length < 5) {
      return { flashcards: rawCards, feedback: [] };
    }

    const model = this.genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: buildCriticPrompt(separator),
    });

    try {
      const result = await Promise.race([
        model.generateContent(flashcards),
        new Promise<never>((_, reject) => {
          setTimeout(
            () => reject(new Error("REQUEST_TIMEOUT")),
            REQUEST_TIMEOUT_MS
          );
        }),
      ]);

      const response = await result.response;
      return this.processCriticResponse(response.text(), rawCards, separator);
    } catch (error) {
      console.error("Critic Agent failed:", error);
      // Fail open: return original cards if critic fails
      return { flashcards: rawCards, feedback: [] };
    }
  }

  private processCriticResponse(
    criticOutput: string,
    originalCards: string[],
    separator: string
  ): CriticResponse {
    const lines = criticOutput
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const keptCards: string[] = [];
    const discardedCards: string[] = [];
    const feedback: string[] = [];

    // Parse lines: "[DECISION] Reason <sep> Q <sep> A"
    for (const line of lines) {
      if (line.startsWith("[KEEP]")) {
        const parts = line.replace("[KEEP]", "").trim().split(separator);
        if (parts.length >= 3) {
          keptCards.push(`${parts[parts.length - 2].trim()} ${separator} ${parts[parts.length - 1].trim()}`);
        } else {
          keptCards.push(line.replace("[KEEP]", "").trim());
        }
      } else if (line.startsWith("[DISCARD]")) {
        const content = line.replace("[DISCARD]", "").trim();
        const firstSep = content.indexOf(separator);
        if (firstSep !== -1) {
          const reason = content.substring(0, firstSep).trim();
          const card = content.substring(firstSep + separator.length).trim();
          discardedCards.push(card);
          if (reason) feedback.push(`Rejected: "${reason}" for card: "${card}"`);
        } else {
          discardedCards.push(content);
          feedback.push(`Rejected: "Low quality" for card: "${content}"`);
        }
      } else {
        if (line.includes(separator)) {
          keptCards.push(line);
        }
      }
    }

    // ENFORCE MINIMUM CARD THRESHOLD (5)
    if (keptCards.length >= 5) {
      return { flashcards: keptCards, feedback };
    }

    // If we have fewer than 5 kept cards, rescue from discarded until we hit 5 (or run out)
    const needed = 5 - keptCards.length;
    const rescued = discardedCards.slice(0, needed);
    const finalSet = [...keptCards, ...rescued];
    
    // Note: We return feedback even if we rescued cards, so the Generator knows purely
    // based on the critic's *intent* what went wrong.
    return { flashcards: finalSet, feedback };
  }
}
