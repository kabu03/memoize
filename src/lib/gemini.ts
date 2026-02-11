import { GoogleGenerativeAI } from "@google/generative-ai";
import { GenerateRequest, DEFAULT_SEPARATOR } from "./schemas";

function buildConceptPrompt(separator: string): string {
  return `You are an expert educator creating flashcards for a junior engineer who wants to grow quickly and effectively while retaining the most important information that can truly make them a specialist in their field.

RULES:
- Output ONLY flashcards in the format: question ${separator} answer
- One flashcard per line
- Focus on HIGH-ROI knowledge: mental models, high-level architecture, "what is X and why use it", core concepts, and the kind of deep understanding that separates specialists from generalists
- Avoid niche edge cases or syntax trivia; focus on the "big picture" and structural understanding
- Include definitions ONLY when they encode a non-trivial concept that aids deeper understanding — skip anything that can be Googled in seconds
- Answers should be concise but precise (1-3 sentences max)
- Aim for 10-20 cards unless the topic is very narrow
- If markdown context/notes are provided, treat them as essential reference material. Use them as the foundation for generating cards, but also draw on your broader knowledge to fill gaps and add depth
- Cards should help someone go from "I've heard of X" to "I understand how X works and fits into the system"
- Do NOT include numbering, headers, explanations, or any text besides the flashcards themselves
- Each flashcard must stand alone — no references to other cards`;
}

function buildDeepDivePrompt(separator: string): string {
  return `You are a staff engineer mentoring a senior engineer. You are creating flashcards to test expert-level knowledge, edge cases, and failure modes.

RULES:
- Output ONLY flashcards in the format: question ${separator} answer
- One flashcard per line
- Focus on EXPERT knowledge: edge cases, race conditions, performance pitfalls, complex tradeoffs, "what happens when X fails", internal implementation details
- Skip basics entirely. Assume the user knows the happy path.
- Ask questions like "What keeps you up at night with this technology?" or "How does this break in production?"
- Answers should be concise but deeply technical (1-3 sentences max)
- Aim for 10-20 cards
- If markdown context/notes are provided, use them to find specific tricky details or implementation specifics to quiz on
- Cards should help someone go from "I can use X" to "I can debug X in a high-stakes production outage"
- Do NOT include numbering, headers, explanations, or any text besides the flashcards themselves
- Each flashcard must stand alone — no references to other cards`;
}

const REQUEST_TIMEOUT_MS = 25000; // 25 seconds

export class GeminiService {
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateFlashcards(
    data: Omit<GenerateRequest, "apiKey">, 
    feedbackContext?: string[]
  ): Promise<string> {
    const { topic, depth, markdownContext, separator = DEFAULT_SEPARATOR } = data;

    let userPrompt = `TOPIC: ${topic.trim()}`;
    if (markdownContext?.trim()) {
      userPrompt += `\n\nCONTEXT FROM NOTES:\n${markdownContext.trim()}`;
    }

    if (feedbackContext && feedbackContext.length > 0) {
      userPrompt += `\n\nCRITICAL FEEDBACK - PLEASE FIX:\nThe previous attempt was rejected for these reasons:\n- ${feedbackContext.join("\n- ")}\n\nPlease generate NEW cards that specifically address this feedback and avoid these pitfalls.`;
    }

    const systemPrompt = depth === "deep-dive"
      ? buildDeepDivePrompt(separator)
      : buildConceptPrompt(separator);

    const model = this.genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: systemPrompt,
    });

    try {
      const result = await Promise.race([
        model.generateContent(userPrompt),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error("REQUEST_TIMEOUT")), REQUEST_TIMEOUT_MS);
        }),
      ]);

      const response = await result.response;
      return this.cleanResponse(response.text(), separator);
    } catch (error) {
      if (error instanceof Error && error.message === "REQUEST_TIMEOUT") {
        throw new Error("Generation timed out. Please try a smaller prompt.");
      }
      throw error;
    }
  }

  private cleanResponse(text: string, separator: string): string {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && line.includes(separator))
      .join("\n");
  }
}
