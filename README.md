# Memoize

Memoize is an AI-powered flashcard generator designed for software engineers who want to master their craft. It leverages Google's Gemini AI to create high-quality flashcards tailored to different levels of depth, helping users move from surface-level awareness to deep, structural understanding.

**🌐 Live at [memoize-fawn.vercel.app](https://memoize-fawn.vercel.app/)**

## BYOK (Bring Your Own Key)

Memoize is a **BYOK** application — it does not store or manage API keys on the server. You provide your own Google Gemini API key directly in the browser. The key is sent only to Google's API to generate flashcards and is never persisted, logged, or transmitted to any other service. This means zero server-side cost, full user control, and no vendor lock-in.

## Agentic Architecture

Memoize uses a **multi-agent pipeline** with a self-correction loop:

1.  **Generator Agent** — Creates flashcards based on your topic and depth selection.
2.  **Critic Agent** — Reviews each card for recall value, question quality, answer precision, and standalone clarity. Cards that don't meet the bar are rejected with specific feedback.
3.  **Self-Correction Loop** — If the Critic rejects too many cards, its feedback is fed back to the Generator, which retries with explicit instructions to fix the identified issues. This loop runs at most once (2 total attempts) to stay within rate limits.

This makes Memoize a true agentic workflow rather than a simple LLM wrapper — the system improves its own output before the user ever sees it.

## Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/)
-   **LLM**: [Google Gemini](https://deepmind.google/technologies/gemini/) (`gemini-2.0-flash`)
-   **Language**: TypeScript

## Getting Started

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm or yarn
-   A Google Gemini API Key

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/kabu03/memoize.git
    cd memoize
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser.

### Usage

1.  Enter your Google Gemini API Key.
2.  Input a topic (e.g., "React Server Components", "Kubernetes Networking").
3.  (Optional) Paste relevant notes or documentation into the context area.
4.  Select your depth: **Concept** or **Deep Dive**.
5.  Click **Generate** to receive your curated flashcards.
