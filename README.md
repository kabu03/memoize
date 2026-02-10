# Memoize

Memoize is an AI-powered flashcard generator designed for engineers who want to master their craft. It leverages Google's Gemini AI to create high-quality flashcards tailored to different levels of depth, helping users move from surface-level awareness to deep, structural understanding.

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
