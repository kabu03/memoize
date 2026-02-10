"use client";

interface FlashcardItemProps {
  question: string;
  answer: string;
  index: number;
}

export default function FlashcardItem({
  question,
  answer,
  index,
}: FlashcardItemProps) {
  return (
    <div
      className="flashcard-item"
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      <div className="flashcard-question">
        <span className="card-label">Q</span>
        <span className="card-text">{question}</span>
      </div>
      <div className="flashcard-divider" />
      <div className="flashcard-answer">
        <span className="card-label card-label-a">A</span>
        <span className="card-text">{answer}</span>
      </div>
    </div>
  );
}
