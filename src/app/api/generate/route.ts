import { NextRequest, NextResponse } from "next/server";
import { GenerateRequestSchema } from "@/lib/schemas";
import { orchestrateGeneration } from "@/lib/orchestrator";

// Allow execution up to 60 seconds (Vercel Hobby Limit)
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Zod Validation
    const validationResult = GenerateRequestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.issues[0].message },
        { status: 400 }
      );
    }

    const { apiKey, ...params } = validationResult.data;

    // 2. Orchestrate Generator → Critic loop
    const result = await orchestrateGeneration(apiKey, params);

    return NextResponse.json({ flashcards: result.flashcards });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    // 3. Safe Error Handling
    if (
      errorMessage.includes("API_KEY_INVALID") ||
      errorMessage.includes("API key") ||
      errorMessage.includes("403")
    ) {
      return NextResponse.json(
        { error: "Invalid API key or quota exceeded." },
        { status: 401 }
      );
    }

    if (errorMessage.includes("timed out")) {
        return NextResponse.json(
            { error: errorMessage },
            { status: 504 }
        );
    }

    // Redact potential keys from logs
    console.error(
      "Generation error:", 
      errorMessage.replace(/AIza[0-9A-Za-z_-]{35}/g, "[REDACTED]")
    );

    return NextResponse.json(
      { error: "Failed to generate flashcards. Please try again." },
      { status: 500 }
    );
  }
}
