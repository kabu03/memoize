"use client";

import { useState, useRef } from "react";

interface InputPanelProps {
  onGenerate: (
    apiKey: string,
    topic: string,
    depth: "concept" | "deep-dive",
    markdownContext?: string,
    separator?: string
  ) => void;
  isLoading: boolean;
}

export default function InputPanel({ onGenerate, isLoading }: InputPanelProps) {
  const [apiKey, setApiKey] = useState("");
  const [topic, setTopic] = useState("");
  const [markdownContent, setMarkdownContent] = useState("");
  const [fileName, setFileName] = useState("");
  const [depth, setDepth] = useState<"concept" | "deep-dive">("concept");
  const [separator, setSeparator] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".md")) {
      alert("Please upload a .md (Markdown) file");
      return;
    }

    if (file.size > 500 * 1024) {
      alert("File size exceeds 500KB limit");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setMarkdownContent(content);
    };
    reader.readAsText(file);
  };

  const clearFile = () => {
    setMarkdownContent("");
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !topic.trim()) return;
    const sep = separator.trim() || undefined;
    if (sep && !/^[^\w\s]+$/.test(sep)) {
      alert("Separator must only contain symbols (no letters, numbers, or spaces)");
      return;
    }
    onGenerate(apiKey, topic, depth, markdownContent || undefined, sep);
  };

  return (
    <div className="input-panel">
      <div className="panel-header">
        <div className="panel-icon">✦</div>
        <h2>Configure</h2>
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <div className="form-group">
          <label htmlFor="api-key">
            <span className="label-icon">🔑</span>
            Gemini API Key
          </label>
          <input
            id="api-key"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your Google Gemini API key"
            className="input-field"
            required
          />
          <span className="field-hint">
            Get one free at{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
            >
              aistudio.google.com
            </a>
            . Your key is stored locally in your browser and never sent to our servers (except to generate cards).
          </span>
        </div>

        <div className="form-group">
          <label htmlFor="topic">
            <span className="label-icon">📚</span>
            Topic or Technology
          </label>
          <textarea
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Kubernetes networking, React Server Components, PostgreSQL query optimization..."
            className="input-field textarea"
            rows={3}
            maxLength={1000}
            required
          />
        </div>

        <div className="form-group">
          <label>
            <span className="label-icon">🎯</span>
            Depth Level
          </label>
          <div className="depth-toggle-group">
            <button
              type="button"
              className={`depth-option ${depth === "concept" ? "active" : ""}`}
              onClick={() => setDepth("concept")}
            >
              <span className="depth-title">Concept</span>
              <span className="depth-desc">Core mental models</span>
            </button>
            <button
              type="button"
              className={`depth-option ${depth === "deep-dive" ? "active" : ""}`}
              onClick={() => setDepth("deep-dive")}
            >
              <span className="depth-title">Deep Dive</span>
              <span className="depth-desc">Edge cases & pitfalls</span>
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="separator">
            <span className="label-icon">✂️</span>
            Separator{" "}
            <span className="optional-tag">optional</span>
          </label>
          <input
            id="separator"
            type="text"
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            placeholder=";;"
            className="input-field"
            maxLength={10}
          />
          <span className="field-hint">
            The delimiter between question and answer. Default: <code>;;</code>. Only symbols allowed (e.g. <code>||</code>, <code>::</code>, <code>-&gt;</code>).
          </span>
        </div>

        <div className="form-group">
          <label>
            <span className="label-icon">📄</span>
            Markdown Notes{" "}
            <span className="optional-tag">optional</span>
          </label>
          <div className="file-upload-area">
            {fileName ? (
              <div className="file-attached">
                <span className="file-name">📎 {fileName}</span>
                <button
                  type="button"
                  onClick={clearFile}
                  className="clear-file-btn"
                >
                  ✕
                </button>
              </div>
            ) : (
              <label htmlFor="md-file" className="file-drop-zone">
                <span className="upload-icon">⬆</span>
                <span>Upload a .md file</span>
                <span className="upload-hint">
                  Your notes will be used as context for better flashcards
                </span>
              </label>
            )}
            <input
              ref={fileInputRef}
              id="md-file"
              type="file"
              accept=".md"
              onChange={handleFileUpload}
              className="file-input-hidden"
            />
          </div>
        </div>

        <button
          type="submit"
          className="generate-btn"
          disabled={isLoading || !apiKey.trim() || !topic.trim()}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Generating...
            </>
          ) : (
            <>
              <span className="btn-icon">⚡</span>
              Generate Flashcards
            </>
          )}
        </button>
      </form>
    </div>
  );
}
