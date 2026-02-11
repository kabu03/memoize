"use client";

import { useState } from "react";
import FlashcardItem from "./FlashcardItem";

interface OutputPanelProps {
  flashcards: string;
  isLoading: boolean;
  error: string | null;
  separator?: string;
}

interface ParsedCard {
  question: string;
  answer: string;
}

function parseFlashcards(raw: string, separator: string = ";;"): ParsedCard[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.includes(separator))
    .map((line) => {
      const [question, ...answerParts] = line.split(separator);
      return {
        question: question.trim(),
        answer: answerParts.join(separator).trim(),
      };
    })
    .filter((card) => card.question && card.answer);
}

export default function OutputPanel({
  flashcards,
  isLoading,
  error,
  separator = ";;" ,
}: OutputPanelProps) {
  const [copied, setCopied] = useState(false);
  const cards = parseFlashcards(flashcards, separator);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(flashcards);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = flashcards;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="output-panel">
      <div className="panel-header">
        <div className="panel-header-left">
          <div className="panel-icon">✦</div>
          <h2>Flashcards</h2>
          {cards.length > 0 && (
            <span className="card-count">{cards.length} cards</span>
          )}
        </div>
        {cards.length > 0 && (
          <button onClick={handleCopy} className="copy-btn">
            {copied ? (
              <>
                <span className="copy-icon">✓</span> Copied!
              </>
            ) : (
              <>
                <span className="copy-icon">📋</span> Copy All
              </>
            )}
          </button>
        )}
      </div>

      <div className="output-content">
        {isLoading && (
          <div className="loading-state">
            <div className="loading-animation">
              <div className="loading-dot" />
              <div className="loading-dot" />
              <div className="loading-dot" />
            </div>
            <p className="loading-text">
              Generating and reviewing flashcards...
            </p>
            <p className="loading-subtext">
              This may take a few seconds
            </p>
          </div>
        )}

        {error && !isLoading && (
          <div className="error-state">
            <span className="error-icon">⚠</span>
            <p className="error-text">{error}</p>
          </div>
        )}

        {!isLoading && !error && cards.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🃏</div>
            <h3>No flashcards yet</h3>
            <p>
              Enter a topic and your API key, then click Generate to create
              flashcards optimized for deep learning.
            </p>
          </div>
        )}

        {!isLoading && cards.length > 0 && (
          <div className="flashcard-list">
            {cards.map((card, i) => (
              <FlashcardItem
                key={i}
                question={card.question}
                answer={card.answer}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
