"use client";

import { useState } from "react";

export default function ExportGuide() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="methodology-section">
      <button
        className="methodology-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className="methodology-toggle-content">
          <span className="methodology-icon">📤</span>
          <div className="methodology-toggle-text">
            <span className="methodology-toggle-title">
              How to Use: Obsidian &amp; Anki
            </span>
            <span className="methodology-toggle-hint">
              Export your flashcards to your favorite tool
            </span>
          </div>
        </div>
        <span className={`methodology-chevron ${isOpen ? "open" : ""}`}>
          ▾
        </span>
      </button>

      <div className={`methodology-content ${isOpen ? "expanded" : ""}`}>
        <div className="methodology-inner">
          <div className="methodology-principles">
            {/* Obsidian */}
            <div className="principle-card">
              <div className="principle-header">
                <span className="principle-number export-obsidian">
                  <span className="export-badge-icon">💎</span>
                </span>
                <h3 className="principle-title">For Obsidian Users</h3>
              </div>
              <p className="principle-text">
                Copy the generated cards directly into your notes. You can then
                use them with the{" "}
                <a
                  href="https://github.com/st3v3nmw/obsidian-spaced-repetition"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="export-link"
                >
                  Spaced Repetition
                </a>{" "}
                community plugin.
              </p>
              <p className="principle-text" style={{ marginTop: "8px" }}>
                For that plugin, the default format for inline flashcards is{" "}
                <code className="export-code">Q :: A</code>. You can specify
                this in the Separator field above, or use something else like{" "}
                <code className="export-code">Q ;; A</code> or{" "}
                <code className="export-code">Q || A</code>.
              </p>
            </div>

            {/* Anki */}
            <div className="principle-card">
              <div className="principle-header">
                <span className="principle-number export-anki">
                  <span className="export-badge-icon">⚡</span>
                </span>
                <h3 className="principle-title">For Anki Users</h3>
              </div>
              <p className="principle-text">
                You can import cards directly into Anki without any plugins:
              </p>

              <ol className="export-steps">
                <li>
                  <span className="export-step-num">1</span>
                  <span>
                    Save your generated cards as a{" "}
                    <code className="export-code">.txt</code> file.
                  </span>
                </li>
                <li>
                  <span className="export-step-num">2</span>
                  <span>
                    Open Anki and click{" "}
                    <strong>File → Import</strong>.
                  </span>
                </li>
                <li>
                  <span className="export-step-num">3</span>
                  <span>Select your text file.</span>
                </li>
                <li>
                  <span className="export-step-num">4</span>
                  <span>
                    In the Import window, set the{" "}
                    <strong>&ldquo;Field Separator&rdquo;</strong> to{" "}
                    <strong>Custom</strong> and type your separator (e.g.{" "}
                    <code className="export-code">;;</code> or{" "}
                    <code className="export-code">||</code>).
                  </span>
                </li>
                <li>
                  <span className="export-step-num">5</span>
                  <span>
                    Click <strong>Import</strong>.
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
