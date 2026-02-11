"use client";

import { useState } from "react";
import InputPanel from "@/components/InputPanel";
import OutputPanel from "@/components/OutputPanel";
import MethodologySection from "@/components/MethodologySection";
import ExportGuide from "@/components/ExportGuide";

export default function Home() {
  const [flashcards, setFlashcards] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [separator, setSeparator] = useState(";;");

  const handleGenerate = async (
    apiKey: string,
    topic: string,
    depth: "concept" | "deep-dive",
    markdownContext?: string,
    customSeparator?: string
  ) => {
    const activeSeparator = customSeparator || ";;";
    setSeparator(activeSeparator);
    setIsLoading(true);
    setError(null);
    setFlashcards("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, topic, depth, markdownContext, separator: activeSeparator }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate flashcards");
      }

      setFlashcards(data.flashcards);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="main-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-group">
            <span className="logo-icon">🧠</span>
            <h1 className="app-title">Memoize</h1>
          </div>
          <p className="app-subtitle">
            AI-powered flashcards for software engineers who want to truly master their craft.
          </p>
        </div>
      </header>

      <div className="split-pane">
        <InputPanel onGenerate={handleGenerate} isLoading={isLoading} />
        <OutputPanel
          flashcards={flashcards}
          isLoading={isLoading}
          error={error}
          separator={separator}
        />
      </div>

      <MethodologySection />
      <ExportGuide />
    </main>
  );
}
