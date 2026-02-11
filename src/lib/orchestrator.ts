import { GeminiService } from "./gemini";
import { CriticService } from "./critic";
import { GenerateRequest, DEFAULT_SEPARATOR } from "./schemas";

const MAX_ATTEMPTS = 2; // Initial + 1 Retry
const MIN_QUALITY_THRESHOLD = 5;

export interface OrchestrationResult {
  flashcards: string;
  attempts: number;
}

/**
 * Orchestrates the Generator → Critic self-correction loop.
 *
 * 1. Generate flashcards.
 * 2. Critique them for quality.
 * 3. If quality is too low (< 5 kept cards), retry once with
 *    the Critic's specific feedback injected into the Generator prompt.
 * 4. Return the best available result.
 *
 * Rate-limit safe: max 2 generation + 2 critique calls = 4 total per request.
 */
export async function orchestrateGeneration(
  apiKey: string,
  params: Omit<GenerateRequest, "apiKey">
): Promise<OrchestrationResult> {
  const generator = new GeminiService(apiKey);
  const critic = new CriticService(apiKey);
  const separator = params.separator || DEFAULT_SEPARATOR;

  let finalFlashcards: string[] = [];
  let attempts = 0;
  let feedback: string[] = [];

  while (attempts < MAX_ATTEMPTS) {
    attempts++;

    // Generate
    const rawFlashcards = await generator.generateFlashcards(params, feedback);

    // Critique
    const criticResult = await critic.reviewFlashcards(
      rawFlashcards,
      params.depth || "concept",
      separator
    );

    // If quality is acceptable OR we've exhausted retries, return what we have.
    if (
      criticResult.flashcards.length >= MIN_QUALITY_THRESHOLD ||
      attempts === MAX_ATTEMPTS
    ) {
      finalFlashcards = criticResult.flashcards;
      break;
    }

    // Quality is low and we have retries left — feed back the critique.
    feedback = criticResult.feedback;
    console.log(
      `[Orchestrator] Attempt ${attempts} quality check failed (${criticResult.flashcards.length} kept). Retrying with feedback.`
    );
  }

  return {
    flashcards: finalFlashcards.join("\n"),
    attempts,
  };
}

