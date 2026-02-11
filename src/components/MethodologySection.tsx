"use client";

import { useState } from "react";

export default function MethodologySection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="methodology-section">
      <button
        className="methodology-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className="methodology-toggle-content">
          <span className="methodology-icon">🔬</span>
          <div className="methodology-toggle-text">
            <span className="methodology-toggle-title">
              The Methodology: Why Memoize Works
            </span>
            <span className="methodology-toggle-hint">
              Built on cognitive science, not intuition
            </span>
          </div>
        </div>
        <span className={`methodology-chevron ${isOpen ? "open" : ""}`}>
          ▾
        </span>
      </button>

      <div className={`methodology-content ${isOpen ? "expanded" : ""}`}>
        <div className="methodology-inner">
          <p className="methodology-intro">
            Learning is often treated as a black box, but cognitive science
            views it as an <strong>optimization problem</strong>. Memoize is
            built on three foundational principles to maximize your{" "}
            <em>&ldquo;Memory Throughput.&rdquo;</em>
          </p>

          <div className="methodology-principles">
            {/* Principle 1 */}
            <div className="principle-card">
              <div className="principle-header">
                <span className="principle-number">01</span>
                <h3 className="principle-title">
                  Active Recall{" "}
                  <span className="principle-subtitle">I/O vs. Read-Only</span>
                </h3>
              </div>
              <p className="principle-text">
                Passive study (re-reading docs) is low-efficiency. Research by{" "}
                <strong>Roediger &amp; Butler (2011)</strong> confirms that the
                effort of retrieving a memory strengthens the neural pathway.
                Memoize forces you to perform this &ldquo;I/O operation&rdquo;
                on every card, converting short-term cache into long-term
                storage.
              </p>
            </div>

            {/* Principle 2 */}
            <div className="principle-card">
              <div className="principle-header">
                <span className="principle-number">02</span>
                <h3 className="principle-title">
                  Spaced Repetition{" "}
                  <span className="principle-subtitle">
                    Latency Management
                  </span>
                </h3>
              </div>
              <p className="principle-text">
                Memory decays exponentially, a phenomenon mapped by{" "}
                <strong>Hermann Ebbinghaus (1885)</strong> as the
                &ldquo;Forgetting Curve&rdquo;. To counter this, we must refresh
                the data just before it is lost.
              </p>
              <div className="principle-details">
                <div className="detail-item">
                  <span className="detail-label">The Algorithm</span>
                  <span className="detail-text">
                    By spacing reviews (1 day → 3 days → 1 week), we flatten the
                    decay curve.
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">The Evidence</span>
                  <span className="detail-text">
                    A meta-analysis by <strong>Cepeda et al. (2008)</strong>{" "}
                    demonstrated that this &ldquo;spaced schedule&rdquo; can{" "}
                    <strong>double retention rates</strong> compared to massed
                    practice.
                  </span>
                </div>
              </div>
            </div>

            {/* Principle 3 */}
            <div className="principle-card">
              <div className="principle-header">
                <span className="principle-number">03</span>
                <h3 className="principle-title">
                  Cognitive Load{" "}
                  <span className="principle-subtitle">Decomposition</span>
                </h3>
              </div>
              <p className="principle-text">
                Complex systems are hard to debug; complex topics are hard to
                memorize. Memoize encourages decomposing monolithic concepts
                (e.g., &ldquo;Kubernetes Architecture&rdquo;) into{" "}
                <strong>atomic units</strong>. This granular approach reduces
                cognitive load, allowing for faster parallel processing of new
                information.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
