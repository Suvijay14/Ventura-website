"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";

export interface Violation {
  id: string;
  line: number;
  severity: "CRITICAL" | "WARNING" | "INFO";
  article: string;
  articleFull: string;
  title: string;
  description: string;
  suggestedFix: string;
  riskLevel?: string;
  checkFixed: (code: string) => boolean;
}

const INITIAL_CODE = `# train.py - AI Recruitment System

import pandas as pd
from sklearn.ensemble import RandomForestClassifier

def train_model():
    df = pd.read_csv('candidates.csv')
    
    features = ['age', 'gender', 'race', 'education']
    X = df[features]
    y = df['hired']
    
    model = RandomForestClassifier()
    model.fit(X, y)
    
    return model`;

const FIXED_CODE = `# train.py - AI Recruitment System

import pandas as pd
from sklearn.ensemble import RandomForestClassifier

def train_model():
    df = pd.read_csv('candidates.csv')
    
    features = ['education', 'experience']
    X = df[features]
    y = df['hired']
    
    model = RandomForestClassifier()
    validate_completeness(df)
    check_bias(df, features)
    model.fit(X, y)
    
    return model`;

const VIOLATION_DEFINITIONS: Violation[] = [
  {
    id: "v1",
    line: 9,
    severity: "WARNING",
    article: "Article 10(2)(f)",
    articleFull: "Article 10(2)(f)",
    title: "Sensitive features found",
    description:
      "The model uses 'age', 'gender' and 'race'. Article 10 does not ban them, but it asks for the data to be examined for possible bias. Removing them does not prove the model is fair, because other columns can stand in for them.",
    suggestedFix: "features = ['education', 'experience']",
    checkFixed: (code) => {
      const featuresLine = code.match(/features\s*=\s*\[([^\]]+)\]/);
      if (!featuresLine) return false;
      const features = featuresLine[1].toLowerCase();
      return (
        !features.includes("gender") &&
        !features.includes("race") &&
        !features.includes("age")
      );
    },
  },
  {
    id: "v2",
    line: 14,
    severity: "WARNING",
    article: "Article 10(3)",
    articleFull: "Article 10(3)",
    title: "No bias or data quality check found",
    description:
      "Training data is used without a visible check for completeness or bias.",
    suggestedFix: `validate_completeness(df)
check_bias(df, features)`,
    checkFixed: (code) =>
      code.includes("validate_completeness") && code.includes("check_bias"),
  },
];


function ViolationsSummary({
  count,
  onFixAll,
}: {
  count: number;
  onFixAll: () => void;
}) {
  if (count === 0) return null;
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 mb-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <div className="flex items-start gap-3">
        <svg
          className="w-6 h-6 text-[#DC2626] flex-shrink-0"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
        <div className="flex-1">
          <h2 className="text-[20px] font-semibold text-[#111827]">
            {count} Finding{count !== 1 ? "s" : ""} to Review
          </h2>
          <p className="text-sm text-[#6B7280] mt-1">
            Edit the sample code, or apply the suggested changes
          </p>
          <button
            type="button"
            onClick={onFixAll}
            className="mt-4 px-5 py-2.5 bg-[#0f172a] text-white text-sm font-medium rounded hover:bg-[#1e293b] transition-colors"
          >
            Fix code
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessBanner({ onReset }: { onReset: () => void }) {
  return (
    <div
      className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-6 mb-6 transition-all duration-300"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-[#22C55E] rounded-full flex items-center justify-center flex-shrink-0">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-[20px] font-semibold text-[#166534]">
            No findings left in this sample
          </h2>
          <p className="text-sm text-[#15803D] mt-0.5">
            This does not mean the code is compliant. A person still has to review the bias results.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-3 text-sm font-medium text-[#166534] hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

function ViolationCard({
  violation,
  articleId,
}: {
  violation: Violation;
  articleId: string;
}) {
  const [showFullArticle, setShowFullArticle] = useState(false);

  return (
    <div
      className="bg-white border-l-4 border-[#DC2626] border border-[#E5E7EB] rounded-r-lg shadow-[0_1px_3px_rgba(0,0,0,0.1)] p-6 mb-4 transition-all duration-200 hover:border-[#BFDBFE] hover:translate-x-0.5"
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="flex-shrink-0 w-8 h-8 bg-[#FEF2F2] rounded-full flex items-center justify-center">
          <svg
            className="w-5 h-5 text-[#DC2626]"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[13px] font-medium text-[#6B7280]">
              Line {violation.line}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase bg-[#FEE2E2] text-[#991B1B]">
              {violation.severity}
            </span>
            <a
              href={`https://artificialintelligenceact.eu/article/${articleId}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-2 rounded"
            >
              {violation.articleFull}
            </a>
          </div>
          <h3 className="text-[18px] font-semibold text-[#111827] mt-2">
            {violation.title}
          </h3>
        </div>
      </div>

      <p className="text-sm text-[#374151] leading-relaxed mb-4">
        {violation.description}
      </p>

      <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-md p-4 mb-4">
        <p className="text-[11px] font-semibold text-[#166534] uppercase tracking-wider mb-2">
          Suggested change:
        </p>
        <pre className="text-[13px] font-mono text-[#15803D] bg-white border border-[#86EFAC] rounded p-3 overflow-x-auto">
          <code>{violation.suggestedFix}</code>
        </pre>
      </div>

      {violation.riskLevel && (
        <p className="text-sm text-[#6B7280] mb-4">
          <span className="font-medium">Risk:</span> {violation.riskLevel}
        </p>
      )}

      <button
        onClick={() => setShowFullArticle(!showFullArticle)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowFullArticle((v) => !v);
          }
          if (e.key === "Escape") setShowFullArticle(false);
        }}
        className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline flex items-center gap-1 transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:ring-offset-2 rounded"
        aria-expanded={showFullArticle}
      >
        {showFullArticle ? "Hide" : "View"} article summary
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${showFullArticle ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {showFullArticle && (
        <div className="mt-4 p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-md">
          <p className="text-[11px] font-semibold text-[#1E3A8A] uppercase tracking-wider mb-2">
            Summary of Article 10:
          </p>
          <p className="text-[13px] text-[#1E3A8A] leading-relaxed">
            Training, validation and testing data for high-risk systems must
            be properly governed. That includes examining the data for possible
            biases and taking measures to detect, prevent and mitigate them.
          </p>
          <a
            href="https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center mt-3 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
          >
            Read complete article →
          </a>
        </div>
      )}
    </div>
  );
}

function EditableCodeEditor({
  code,
  onChange,
  violations,
}: {
  code: string;
  onChange: (code: string) => void;
  violations: Violation[];
}) {
  const lines = code.split("\n");
  const violationLines = new Set(violations.map((v) => v.line));
  const lineHeight = 1.6;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  return (
    <div className="relative font-mono text-sm">
      <div
        className="absolute top-0 left-0 w-12 pr-4 text-right text-[#9CA3AF] select-none pointer-events-none"
        style={{ lineHeight: lineHeight, minHeight: lines.length * lineHeight + "em" }}
      >
        {lines.map((_, i) => (
          <div
            key={i}
            className={violationLines.has(i + 1) ? "bg-[#FEF2F2]" : ""}
            style={{ minHeight: lineHeight + "em" }}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        value={code}
        onChange={handleChange}
        spellCheck={false}
        rows={Math.max(18, lines.length + 1)}
        className="block w-full pl-14 pr-4 py-0 resize-y bg-transparent border-0 focus:ring-0 focus:outline-none text-[#1F2937] font-mono text-sm align-top"
        style={{ tabSize: 4, lineHeight: lineHeight }}
        placeholder="Edit the sample code..."
        aria-label="Editable code"
      />
    </div>
  );
}

export default function InteractiveViolationDemo() {
  const [code, setCode] = useState(INITIAL_CODE);

  const activeViolations = useMemo(() => {
    return VIOLATION_DEFINITIONS.filter((v) => !v.checkFixed(code));
  }, [code]);

  const allFixed = activeViolations.length === 0;

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-12 pt-[90px]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-[30px] font-light text-[#111827] leading-tight mb-2">
            train.py: sample findings
          </h1>
          <p className="text-base text-[#6B7280]">
            Sample data · Edit the code to clear the findings
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div
            className={`lg:order-1 order-2 bg-white border border-[#E5E7EB] rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-all duration-500 ${
              allFixed ? "blur-sm pointer-events-none select-none" : ""
            }`}
          >
            <div className="bg-[#F3F4F6] border-b border-[#E5E7EB] px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-[#374151]">
                train.py
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCode(INITIAL_CODE)}
                  className="text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
                >
                  Reset
                </button>
                <span className="text-xs text-[#6B7280]">Python</span>
              </div>
            </div>
            <div className="p-6 overflow-x-auto">
              <EditableCodeEditor
                code={code}
                onChange={setCode}
                violations={activeViolations}
              />
            </div>
          </div>

          <div className="lg:order-2 order-1">
            {allFixed ? (
              <SuccessBanner onReset={() => setCode(INITIAL_CODE)} />
            ) : (
              <ViolationsSummary
                count={activeViolations.length}
                onFixAll={() => setCode(FIXED_CODE)}
              />
            )}

            <div className="space-y-0">
              {activeViolations.map((violation) => (
                <ViolationCard
                  key={violation.id}
                  violation={violation}
                  articleId={violation.article.split("(")[0].replace("Article ", "")}
                />
              ))}
            </div>

            {allFixed && (
              <section className="mt-12 pt-12 border-t border-[#E5E7EB]">
                <h2 className="text-[24px] font-light text-[#111827] mb-2">
                  Want to try this on your own code?
                </h2>
                <p className="text-[15px] text-[#6B7280] mb-6">
                  The scanner is an early version. Leave your details and we will
                  contact you about the pilot.
                </p>
                <Link
                  href="#request"
                  className="inline-block px-6 py-3 bg-[#0f172a] text-white text-[15px] font-medium rounded hover:bg-[#1e293b] transition-colors"
                >
                  Request a demo
                </Link>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
